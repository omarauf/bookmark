import { type ComponentType, isValidElement, type ReactNode, type SVGProps } from "react";

export type OptionIcon = ComponentType<SVGProps<SVGSVGElement>> | ReactNode;

export function renderIcon(icon: OptionIcon, className: string): ReactNode {
  if (icon == null || typeof icon === "boolean") return null;

  // Nodes: strings, numbers, arrays, and React elements such as <Star />.
  if (
    typeof icon === "string" ||
    typeof icon === "number" ||
    Array.isArray(icon) ||
    isValidElement(icon)
  ) {
    return icon;
  }

  // Anything else is a component (plain function, forwardRef, or memo).
  const Icon = icon as ComponentType<SVGProps<SVGSVGElement>>;
  return <Icon className={className} />;
}
