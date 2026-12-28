import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Tag } from "@workspace/contracts/tag";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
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
import { orpc } from "@/integrations/orpc";

const DeleteTagFormSchema = z
  .object({
    mode: z.enum(["move", "detach"]),
    moveTo: z.string().optional(),
  })
  .refine((v) => v.mode === "detach" || v.moveTo, { path: ["moveTo"], message: "Select a tag" });

type DeleteTagForm = z.infer<typeof DeleteTagFormSchema>;

type Props = {
  tag: Tag & { count: number };
};

/** Deletes a tag, optionally moving its items to another tag first. */
export function DeleteTagDialog({ tag }: Props) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const tagsQuery = useQuery(orpc.tag.list.queryOptions({ enabled: open }));
  const hasItems = tag.count > 0;

  const deleteMutation = useMutation(
    orpc.tag.delete.mutationOptions({
      onSuccess() {
        toast.success("Tag deleted successfully");
        setOpen(false);
      },
      onError(error) {
        toast.error(error.message);
      },
      // Tags are embedded in every kind of item list, so refresh them all.
      onSettled: () => queryClient.invalidateQueries(),
    }),
  );

  const form = useAppForm({
    defaultValues: { mode: hasItems ? "move" : "detach" } as DeleteTagForm,
    validators: { onChange: DeleteTagFormSchema },
    onSubmit: ({ value }) => {
      const destination = value.mode === "move" ? value.moveTo : null;
      // Without `moveTo` the server refuses if items were attached in the meantime.
      deleteMutation.mutate({ id: tag.id, moveTo: hasItems ? destination : undefined });
    },
  });

  const onOpenChange = (next: boolean) => {
    if (next) form.reset();
    setOpen(next);
  };

  const options = tagsQuery.data
    ?.filter((t) => t.id !== tag.id)
    .map((t) => ({
      value: t.id,
      label: `#${t.name}`,
      count: t.count,
      icon: (
        <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: t.color }} />
      ),
    }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="rounded-sm p-1 text-muted-foreground transition-colors hover:text-destructive"
          >
            <Trash2 size={16} />
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            form.handleSubmit();
          }}
        >
          <DialogHeader>
            <DialogTitle>Delete #{tag.name}</DialogTitle>
          </DialogHeader>

          {hasItems && (
            <>
              <form.AppField name="mode">
                {(field) => (
                  <field.Radio
                    label={`${tag.count} ${tag.count === 1 ? "item" : "items"}`}
                    options={[
                      { value: "move", label: "Move to another tag" },
                      { value: "detach", label: "Only remove the tag" },
                    ]}
                  />
                )}
              </form.AppField>
              <form.Subscribe selector={(state) => state.values.mode === "move"}>
                {(isMove) =>
                  isMove && (
                    <form.AppField name="moveTo">
                      {(field) => (
                        <field.ListPicker
                          mode="single"
                          options={options}
                          placeholder="Select a tag"
                          searchable
                        />
                      )}
                    </form.AppField>
                  )
                }
              </form.Subscribe>
            </>
          )}

          <DialogFooter>
            <DialogClose
              render={
                <Button variant="outline" disabled={deleteMutation.isPending}>
                  Cancel
                </Button>
              }
            />
            <form.Subscribe selector={(state) => [state.canSubmit, state.values.mode] as const}>
              {([canSubmit, mode]) => (
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={!canSubmit || deleteMutation.isPending}
                >
                  {deleteMutation.isPending
                    ? "Deleting..."
                    : mode === "move"
                      ? "Move and delete"
                      : "Delete"}
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
