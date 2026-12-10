import { type ComponentType, type SVGProps, useEffect, useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";
import { cn } from "@/lib/utils";
import { FormBase, type FormControlProps } from "../common/form-base";
import { FormFloating } from "../common/form-floating";
import { useFieldContext } from "../context";

type Props = FormControlProps & {
  placeholder?: string;
  dir?: "ltr" | "rtl";
  disabled?: boolean;
  type?: "text" | "email" | "password";
  variant?: "default" | "floating";
  clearOnEmpty?: boolean;
  debounceMs?: number;
  className?: string;
  classNames?: {
    input?: string;
  };
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
};

export function InputField({
  placeholder,
  dir,
  disabled,
  className,
  classNames,
  type,
  variant = "default",
  clearOnEmpty = false,
  debounceMs = 0,
  icon: Icon,
  ...props
}: Props) {
  const id = useId();
  const field = useFieldContext<string | number | undefined>();
  const [inputValue, setInputValue] = useState(field.state.value ?? "");
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

  const updateValue = (value: string) => {
    if (clearOnEmpty && value === "") {
      field.handleChange(undefined);
    } else {
      field.handleChange(value);
    }
  };
  const debouncedUpdate = useDebouncedCallback(updateValue, debounceMs);

  useEffect(() => {
    debouncedUpdate.cancel();
    setInputValue(field.state.value ?? "");
    return debouncedUpdate.cancel;
  }, [field.state.value, debouncedUpdate]);

  const handleChange = (value: string) => {
    if (debounceMs > 0) {
      setInputValue(value);
      debouncedUpdate(value);
    } else {
      updateValue(value);
    }
  };

  const handleBlur = () => {
    if (debounceMs > 0) {
      debouncedUpdate.cancel();
      if (inputValue !== (field.state.value ?? "")) {
        updateValue(String(inputValue));
      }
    }
    field.handleBlur();
  };

  const comp = (
    <Input
      id={id}
      name={field.name}
      value={debounceMs > 0 ? inputValue : (field.state.value ?? "")}
      onBlur={handleBlur}
      placeholder={variant === "default" ? placeholder : ""}
      type={type}
      onChange={(e) => handleChange(e.target.value)}
      className={cn(Icon && "ps-9", classNames?.input)}
      aria-invalid={isInvalid}
      dir={dir}
      disabled={disabled}
    />
  );

  if (variant === "floating") {
    return (
      <FormFloating type="input" id={id} {...props}>
        {comp}
      </FormFloating>
    );
  }

  return (
    <FormBase
      id={id}
      classNames={{
        ...classNames,
        wrapper: cn(Icon && "relative", classNames?.wrapper),
      }}
      {...props}
    >
      {comp}
      {Icon && (
        <div className="pointer-events-none absolute inset-s-0 inset-y-0 flex items-center ps-3 text-muted-foreground/80 group-has-[select[disabled]]:opacity-50">
          {<Icon className="h-4 w-4" />}
        </div>
      )}
    </FormBase>
  );
}

export function DebouncedInputField({ debounceMs = 300, ...props }: Props) {
  return <InputField {...props} debounceMs={debounceMs} />;
}
