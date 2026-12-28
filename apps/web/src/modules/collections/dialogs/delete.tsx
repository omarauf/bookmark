import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CollectionWithCount } from "@workspace/contracts/collection";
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
import { withPathLabels } from "../utils";

const DeleteCollectionFormSchema = z
  .object({
    mode: z.enum(["move", "detach"]),
    moveTo: z.string().optional(),
  })
  .refine((v) => v.mode === "detach" || v.moveTo, {
    path: ["moveTo"],
    message: "Select a collection",
  });

type DeleteCollectionForm = z.infer<typeof DeleteCollectionFormSchema>;

type Props = {
  collection: CollectionWithCount;
};

/** Deletes a childless collection, optionally moving its items to another collection first. */
export function DeleteCollectionDialog({ collection }: Props) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const optionsQuery = useQuery(orpc.collection.options.queryOptions({ enabled: open }));
  const hasItems = collection.count > 0;
  const hasChildren = optionsQuery.data?.some((o) => o.parentId === collection.id) ?? false;

  const deleteMutation = useMutation(
    orpc.collection.delete.mutationOptions({
      onSuccess() {
        toast.success("Collection deleted successfully");
        setOpen(false);
      },
      onError(error) {
        toast.error(error.message);
      },
      // Collections are embedded in every kind of item list, so refresh them all.
      onSettled: () => queryClient.invalidateQueries(),
    }),
  );

  const form = useAppForm({
    defaultValues: { mode: hasItems ? "move" : "detach" } as DeleteCollectionForm,
    validators: { onChange: DeleteCollectionFormSchema },
    onSubmit: ({ value }) => {
      const destination = value.mode === "move" ? value.moveTo : null;
      // Without `moveTo` the server refuses if items were attached in the meantime.
      deleteMutation.mutate({ id: collection.id, moveTo: hasItems ? destination : undefined });
    },
  });

  const onOpenChange = (next: boolean) => {
    if (next) form.reset();
    setOpen(next);
  };

  const options =
    optionsQuery.data &&
    withPathLabels(optionsQuery.data)
      .filter((o) => o.value !== collection.id)
      .map((o) => ({
        value: o.value,
        label: o.label,
        icon: (
          <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: o.color }} />
        ),
        count: o.count,
      }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger
        render={
          <Button variant="ghost" size="icon">
            <Trash2 className="h-4 w-4" />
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
            <DialogTitle>Delete {collection.label}</DialogTitle>
          </DialogHeader>

          {hasChildren && <p className="text-sm">Move or delete its child collections first.</p>}

          {hasItems && !hasChildren && (
            <>
              <form.AppField name="mode">
                {(field) => (
                  <field.Radio
                    label={`${collection.count} ${collection.count === 1 ? "item" : "items"}`}
                    options={[
                      { value: "move", label: "Move to another collection" },
                      { value: "detach", label: "Only remove from the collection" },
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
                          placeholder="Select a collection"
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
                  disabled={!canSubmit || hasChildren || deleteMutation.isPending}
                >
                  {deleteMutation.isPending
                    ? "Deleting..."
                    : mode === "move" && !hasChildren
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
