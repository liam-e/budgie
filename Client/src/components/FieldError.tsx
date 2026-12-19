import type { ReactNode } from "react";

const FieldError = ({ children }: { children?: ReactNode }) =>
  children ? (
    <p role="alert" className="text-sm font-bold text-loss">
      {children}
    </p>
  ) : null;

export default FieldError;
