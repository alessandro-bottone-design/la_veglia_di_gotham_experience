import { useId, type InputHTMLAttributes } from "react";
export default function FormInput({
  label,
  error,
  success,
  "aria-describedby": describedBy,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  success?: string;
}) {
  const id = useId();
  const supportingText = error || success;
  const supportingId = supportingText ? `${id}-supporting` : undefined;
  return (
    <div
      className={"ds-field" + (error ? " ds-field-error" : "")}
      data-figma-node="246:3963"
    >
      <label className="ds-body-space ds-bold ds-glow-text" htmlFor={id}>
        {label}
      </label>
      <div className="ds-field-control">
        <input
          {...props}
          id={id}
          autoComplete="off"
          aria-invalid={!!error}
          aria-describedby={
            [describedBy, supportingId].filter(Boolean).join(" ") || undefined
          }
        />
      </div>
      {supportingText && (
        <p
          className={`ds-caption ds-bold ds-glow-text ${error ? "ds-secondary" : "ds-primary"}`}
          id={supportingId}
          data-figma-node={error ? "245:3946" : "245:3947"}
        >
          {supportingText}
        </p>
      )}
    </div>
  );
}
