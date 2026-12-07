import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";

const control =
  "w-full border-0 border-b border-line bg-transparent px-0 py-2.5 text-[15px] text-ink placeholder:text-faint focus:border-ink focus:outline-none focus:ring-0 transition-colors";

interface FieldProps {
  label: string;
  hint?: string;
  children: ReactNode;
  htmlFor?: string;
}

/** Label + control wrapper. Labels use the editorial "eyebrow" style. */
export function Field({ label, hint, children, htmlFor }: FieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={htmlFor} className="eyebrow text-muted">
        {label}
      </label>
      {children}
      {hint && <p className="text-muted text-xs">{hint}</p>}
    </div>
  );
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${control} ${props.className ?? ""}`} />;
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={3} {...props} className={`${control} resize-none ${props.className ?? ""}`} />;
}

/** Group label for chip sets etc. (not tied to a single input). */
export function FieldGroup({ label, children, aside }: { label: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-2.5">
      <legend className="eyebrow text-muted mb-2.5 flex w-full items-center justify-between">
        <span>{label}</span>
        {aside}
      </legend>
      {children}
    </fieldset>
  );
}
