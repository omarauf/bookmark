import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Scrape } from "@workspace/contracts/scrape";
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
} from "@/components/ui/alert-dialog";
import { orpc } from "@/integrations/orpc";

type Props = {
  scrape: Scrape | undefined;
  onClose: () => void;
};

/** Explains the jobs a scrape will create before queueing it. Open while `scrape` is set. */
export function ProcessScrapeDialog({ scrape, onClose }: Props) {
  const queryClient = useQueryClient();
  const mutation = useMutation(
    orpc.scrape.process.mutationOptions({
      onSuccess: ({ jobId }) => {
        queryClient.invalidateQueries({ queryKey: orpc.scrape.list.key() });
        onClose();
        toast.success(`Scrape processing queued (Job ID: ${jobId})`);
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const onOpenChange = (open: boolean) => {
    if (!open && !mutation.isPending) onClose();
  };

  const onProcess = () => {
    if (scrape) mutation.mutate({ id: scrape.id });
  };

  return (
    <AlertDialog open={scrape !== undefined} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-black text-white">
        <AlertDialogHeader>
          <AlertDialogTitle>Process scrape?</AlertDialogTitle>
          <AlertDialogDescription render={<div />} className="text-left">
            <ol className="flex list-decimal flex-col gap-2.5 pl-5">
              <li>
                <code className="text-white">scrape_process</code> reads the scrape file from S3 and
                adds its items and relations to your library. Existing ones are skipped and invalid
                items are logged.
              </li>
              <li>
                It queues a <code className="text-white">download_media</code> job for each media
                file found, if any. Each job saves the file to S3 and attaches it to its item. Files
                already in S3 are not downloaded again.
              </li>
            </ol>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onProcess} disabled={mutation.isPending}>
            {mutation.isPending ? "Creating job..." : "Create process job"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
