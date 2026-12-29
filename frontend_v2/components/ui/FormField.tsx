import { useId, type ReactNode } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "./field";

type Attributes = { id: string; required?: boolean; "aria-invalid"?: true; "aria-describedby"?: string };

export function FormField({ id, label, required, optional, description, error, children }: {
  id?: string; label: string; required?: boolean; optional?: boolean; description?: string; error?: string;
  children: (attributes: Attributes) => ReactNode;
}) {
  const generated = useId();
  const key = id ?? generated;
  const described = [description && key+"-hint", error && key+"-error"].filter(Boolean).join(" ");
  return <Field className="gap-1.5" data-invalid={!!error}>
    <FieldLabel htmlFor={key}>{label}{required ? <span aria-hidden className="text-destructive"> *</span> : optional && " (opsional)"}</FieldLabel>
    {children({ id: key, required, "aria-invalid": error ? true : undefined, "aria-describedby": described || undefined })}
    {description && <FieldDescription id={key+"-hint"} className="text-xs text-muted">{description}</FieldDescription>}
    {error && <FieldError id={key+"-error"} role="alert" className="text-xs text-destructive">{error}</FieldError>}
  </Field>;
}
