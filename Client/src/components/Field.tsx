import { useId, type ComponentProps } from "react";
import FieldError from "./FieldError";

interface FieldProps extends ComponentProps<"input"> {
  label: string;
  hint?: string;
  error?: string;
}

const Field = ({ label, hint, error, ...props }: FieldProps) => {
  const id = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-bold">
        {label}
      </label>
      <input id={id} className="field" aria-invalid={!!error} {...props} />
      {hint && <p className="text-sm">{hint}</p>}
      <FieldError>{error}</FieldError>
    </div>
  );
};

export default Field;
