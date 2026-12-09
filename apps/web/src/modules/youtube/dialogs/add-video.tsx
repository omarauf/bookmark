import { isDefinedError } from "@orpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { YoutubeSchemas } from "@workspace/contracts/views/youtube";
import { LoaderCircle, Plus } from "lucide-react";
import { toast } from "sonner";
import { useAppForm } from "@/components/form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useBoolean } from "@/hooks/use-boolean";
import { orpc } from "@/integrations/orpc";

export function AddYoutubeVideoDialog() {
  const open = useBoolean();
  const queryClient = useQueryClient();

  const addMutation = useMutation(
    orpc.youtube.add.mutationOptions({
      onSuccess: () => {
        open.setFalse();
        toast.success("Video added");
        return queryClient.invalidateQueries({ queryKey: orpc.youtube.list.key() });
      },
      onError: (error) => {
        toast.error(isDefinedError(error) ? error.message : "Couldn't add the video. Try again.");
      },
    }),
  );

  const form = useAppForm({
    defaultValues: { source: "" },
    onSubmit: ({ value }) => {
      const input = YoutubeSchemas.add.request.safeParse(value);
      if (!input.success) {
        toast.error("Enter a YouTube video URL or video ID.");
        return;
      }
      addMutation.mutate(input.data);
    },
  });

  const onOpenChange = (nextOpen: boolean) => {
    if (addMutation.isPending) return;
    if (nextOpen) form.reset();
    open.setValue(nextOpen);
  };

  return (
    <Dialog open={open.value} onOpenChange={onOpenChange}>
      <DialogTrigger render={<Button />}>
        <Plus data-icon="inline-start" />
        Add video
      </DialogTrigger>
      <DialogContent className="bg-black text-white" showCloseButton={false}>
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (!addMutation.isPending) void form.handleSubmit();
          }}
        >
          <DialogHeader>
            <DialogTitle>Add video</DialogTitle>
          </DialogHeader>
          <form.AppField name="source">
            {(field) => (
              <field.Input
                label="YouTube URL or video ID"
                placeholder="https://youtu.be/…"
                disabled={addMutation.isPending}
              />
            )}
          </form.AppField>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={addMutation.isPending} />}>
              Cancel
            </DialogClose>
            <form.Subscribe selector={(state) => !state.values.source.trim()}>
              {(isEmpty) => (
                <Button type="submit" disabled={isEmpty || addMutation.isPending}>
                  {addMutation.isPending && (
                    <LoaderCircle className="animate-spin" data-icon="inline-start" />
                  )}
                  {addMutation.isPending ? "Adding…" : "Add"}
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
