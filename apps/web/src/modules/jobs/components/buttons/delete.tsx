import { useSelector } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type DeleteJobs,
  FinishedJobStatusValues,
  JobSchemas,
  type JobStatus,
  JobTypeValues,
} from "@workspace/contracts/job";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAppForm } from "@/components/form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useBoolean } from "@/hooks/use-boolean";
import { orpc } from "@/integrations/orpc";
import { formatLabel } from "@/modules/jobs/format-label";

const isFinished = (status: JobStatus) =>
  (FinishedJobStatusValues as readonly JobStatus[]).includes(status);

export function JobDeleteButton() {
  const queryClient = useQueryClient();
  const dialog = useBoolean();

  const { data: stats } = useQuery(orpc.job.stats.queryOptions({ refetchInterval: 2000 }));

  const deleteMutation = useMutation(
    orpc.job.delete.mutationOptions({
      onSuccess: ({ deleted }) => {
        dialog.setFalse();
        queryClient.invalidateQueries({ queryKey: orpc.job.list.key() });
        queryClient.invalidateQueries({ queryKey: orpc.job.stats.key() });
        toast.success(`Deleted ${deleted.toLocaleString()} job(s)`);
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const form = useAppForm({
    defaultValues: { types: [], statuses: [] } as DeleteJobs,
    validators: { onChange: JobSchemas.delete.request },
    onSubmit: ({ value }) => deleteMutation.mutate(value),
  });
  const { types, statuses } = useSelector(form.store, (state) => state.values);

  const finished = stats?.byTypeAndStatus.filter((row) => isFinished(row.status)) ?? [];
  const countOf = (rows: typeof finished) => rows.reduce((sum, row) => sum + row.count, 0);

  const selectedCount = countOf(
    finished.filter(
      (row) =>
        (types.length === 0 || types.includes(row.type)) &&
        (statuses.length === 0 || statuses.some((status) => status === row.status)),
    ),
  );

  const statusOptions = FinishedJobStatusValues.map((value) => ({
    value,
    count: countOf(finished.filter((row) => row.status === value)),
  }));
  const typeOptions = JobTypeValues.map((value) => ({
    value,
    count: countOf(finished.filter((row) => row.type === value)),
  })).filter(({ value, count }) => count > 0 || types.includes(value));

  const onOpenChange = (open: boolean) => {
    if (open) form.reset();
    dialog.setValue(open);
  };

  return (
    <Dialog open={dialog.value} onOpenChange={onOpenChange}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            className="text-destructive hover:text-destructive"
            disabled={finished.length === 0}
          >
            <Trash2 />
            <span className="pt-0.5">Delete</span>
          </Button>
        }
      />
      <DialogContent>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            form.handleSubmit();
          }}
        >
          <DialogHeader>
            <DialogTitle>Delete jobs?</DialogTitle>
            <DialogDescription>
              Permanently deletes finished jobs and their logs. Active jobs are kept. Select nothing
              to delete all.
            </DialogDescription>
          </DialogHeader>

          <form.AppField name="statuses">
            {(field) => (
              <OptionChips
                label="Status"
                options={statusOptions}
                selected={field.state.value}
                onSelect={field.handleChange}
              />
            )}
          </form.AppField>
          <form.AppField name="types">
            {(field) => (
              <OptionChips
                label="Type"
                options={typeOptions}
                selected={field.state.value}
                onSelect={field.handleChange}
              />
            )}
          </form.AppField>

          <DialogFooter>
            <DialogClose
              render={
                <Button variant="outline" disabled={deleteMutation.isPending}>
                  Cancel
                </Button>
              }
            />
            <Button
              type="submit"
              variant="destructive"
              disabled={selectedCount === 0 || deleteMutation.isPending}
            >
              {`Delete ${selectedCount.toLocaleString()} job${selectedCount === 1 ? "" : "s"}`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

type OptionChipsProps<Value extends string> = {
  label: string;
  options: { value: Value; count: number }[];
  selected: Value[];
  onSelect: (selected: Value[]) => void;
};

function OptionChips<Value extends string>({
  label,
  options,
  selected,
  onSelect,
}: OptionChipsProps<Value>) {
  return (
    <div className="flex flex-col gap-2">
      <span className="font-medium text-xs">{label}</span>
      <ToggleGroup
        multiple
        variant="outline"
        size="sm"
        spacing={1.5}
        className="w-full flex-wrap"
        value={selected}
        onValueChange={(value) => onSelect(value as Value[])}
      >
        {options.map(({ value, count }) => (
          <ToggleGroupItem key={value} value={value} className="aria-pressed:border-foreground">
            {formatLabel(value)}
            <span className="text-muted-foreground tabular-nums">{count.toLocaleString()}</span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
