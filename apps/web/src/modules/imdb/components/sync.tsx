import { useMutation } from "@tanstack/react-query";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useBoolean } from "@/hooks/use-boolean";
import { orpc } from "@/integrations/orpc";

export function SyncButton() {
  const dialog = useBoolean();
  const mutation = useMutation(
    orpc.imdb.sync.mutationOptions({
      onSuccess: () => {
        dialog.setFalse();
        toast.success("IMDb sync queued");
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const onOpenChange = (open: boolean) => {
    if (!mutation.isPending) dialog.setValue(open);
  };

  return (
    <AlertDialog open={dialog.value} onOpenChange={onOpenChange}>
      <AlertDialogTrigger
        render={
          <Button variant="outline" size="icon" title="Sync IMDb" disabled={mutation.isPending} />
        }
      >
        <RotateCcw data-icon="inline-start" />
      </AlertDialogTrigger>

      <AlertDialogContent className="bg-black text-white">
        <AlertDialogHeader>
          <AlertDialogTitle>Sync IMDb bookmarks?</AlertDialogTitle>
          <AlertDialogDescription render={<div />} className="text-left">
            <ol className="flex list-decimal flex-col gap-2.5 pl-5">
              <li>
                <code className="text-white">imdb_discover</code> scans imported Chrome bookmarks
                for IMDb title links and skips titles already in your library.
              </li>
              <li>
                It queues an <code className="text-white">imdb_fetch</code> job for each new title.
                Each job fetches the details and replaces the source bookmark after a successful
                import.
              </li>
            </ol>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => mutation.mutate({})} disabled={mutation.isPending}>
            {mutation.isPending ? "Creating job..." : "Create sync job"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
