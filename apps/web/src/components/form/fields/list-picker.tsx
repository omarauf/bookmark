import { ChevronDown, Loader2, PlusCircle, XCircle } from "lucide-react";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import {
  Faceted,
  FacetedBadge,
  FacetedBadgeList,
  FacetedClear,
  FacetedContent,
  FacetedEmpty,
  FacetedGroup,
  FacetedInput,
  FacetedItem,
  FacetedItemIndicator,
  FacetedList,
  FacetedTrigger,
  FacetedValue,
} from "@/components/ui/faceted";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { FormBase, type FormControlProps } from "../common/form-base";
import { type OptionIcon, renderIcon } from "../common/render-icon";
import { useFieldContext } from "../context";

type Option = {
  value: string;
  label: string;
  /** Shown at the end of the row, such as a list's member count. */
  count?: number;
  icon?: OptionIcon;
};

type Props = FormControlProps & {
  /** Undefined while the options load. */
  options: Option[] | undefined;
  variant?: "list" | "faceted";
  mode?: "single" | "multiple";
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  className?: string;
  classNames?: {
    content?: string;
  };
  searchable?: boolean;
  clearable?: boolean;
};

/** Pick one value in single mode, or an array of values in multiple mode. */
export function ListPickerField({
  options,
  variant = "list",
  mode = "multiple",
  placeholder = "Choose…",
  searchPlaceholder = "Search",
  emptyMessage = "Nothing found.",
  disabled,
  className,
  classNames,
  searchable,
  clearable,
  ...props
}: Props) {
  const id = useId();
  const field = useFieldContext<string | string[] | undefined>();

  const multiple = mode === "multiple";
  const hasSelection = Array.isArray(field.state.value)
    ? field.state.value.length > 0
    : !!field.state.value;
  const clear = () => field.handleChange(multiple ? [] : undefined);

  const isLoading = !options && !disabled;
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

  return (
    <FormBase id={id} classNames={classNames} {...props}>
      <Faceted
        multiple={multiple}
        value={field.state.value ?? (multiple ? [] : "")}
        onValueChange={(next) => field.handleChange(next ?? (multiple ? [] : undefined))}
        onOpenChange={(open) => !open && field.handleBlur()}
        items={options}
      >
        <FacetedTrigger
          render={
            <Button
              id={id}
              variant="outline"
              aria-invalid={isInvalid}
              disabled={disabled || isLoading}
              className={cn(
                variant === "list" ? "h-auto min-h-8 w-full font-normal" : "w-fit",
                className,
              )}
            />
          }
        >
          <ListPickerTrigger
            variant={variant}
            placeholder={placeholder}
            label={props.label}
            isLoading={isLoading}
            hasSelection={hasSelection}
            onClear={clear}
          />
        </FacetedTrigger>
        <FacetedContent
          aria-label={props.label}
          className={cn(
            "w-(--anchor-width)",
            variant === "faceted" && "min-w-50",
            classNames?.content,
          )}
        >
          {searchable && <FacetedInput placeholder={searchPlaceholder} />}
          <FacetedList className="max-h-full">
            <FacetedEmpty>{emptyMessage}</FacetedEmpty>
            <FacetedGroup className="max-h-72 scroll-py-1 overflow-y-auto overflow-x-hidden">
              {options?.map((option) => (
                <FacetedItem key={option.value} value={option.value}>
                  {renderIcon(option.icon, "size-4")}{" "}
                  <span className="flex-1 truncate">{option.label}</span>
                  <FacetedItemIndicator>{option.count?.toLocaleString()}</FacetedItemIndicator>
                </FacetedItem>
              ))}
            </FacetedGroup>
            {clearable && <FacetedClear>Clear filter</FacetedClear>}
          </FacetedList>
        </FacetedContent>
      </Faceted>
    </FormBase>
  );
}

type ListPickerTriggerProps = {
  variant: "list" | "faceted";
  placeholder: string;
  label?: string;
  isLoading: boolean;
  hasSelection: boolean;
  onClear: () => void;
};

function ListPickerTrigger({
  variant,
  placeholder,
  label,
  isLoading,
  hasSelection,
  onClear,
}: ListPickerTriggerProps) {
  if (isLoading) {
    return (
      <span className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading...
      </span>
    );
  }

  if (variant === "faceted") {
    return (
      <>
        {hasSelection ? (
          <span
            aria-hidden="true"
            className="rounded-sm opacity-70 transition-opacity hover:opacity-100"
            onClick={(event) => {
              event.stopPropagation();
              onClear();
            }}
          >
            <XCircle />
          </span>
        ) : (
          <PlusCircle />
        )}
        {label ?? placeholder}
        {hasSelection && (
          <>
            <Separator
              orientation="vertical"
              className="mx-0.5 data-vertical:h-4 data-vertical:self-center"
            />
            <FacetedValue>
              {(selected) => (
                <FacetedBadgeList>
                  {selected.length > 2 ? (
                    <FacetedBadge>{selected.length} selected</FacetedBadge>
                  ) : (
                    selected.map((item) => (
                      <FacetedBadge key={item.value}>
                        <span className="truncate">{item.label}</span>
                      </FacetedBadge>
                    ))
                  )}
                </FacetedBadgeList>
              )}
            </FacetedValue>
          </>
        )}
      </>
    );
  }

  return (
    <>
      <FacetedValue>
        {(selected) =>
          selected.length === 0 ? (
            <span className="text-muted-foreground">{placeholder}</span>
          ) : (
            <FacetedBadgeList className="flex-wrap">
              {selected.map((item) => (
                <FacetedBadge key={item.value}>{item.label}</FacetedBadge>
              ))}
            </FacetedBadgeList>
          )
        }
      </FacetedValue>
      <ChevronDown className="ms-auto text-muted-foreground" />
    </>
  );
}
