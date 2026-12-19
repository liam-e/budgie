import type { ComponentProps } from "react";
import Spinner from "./Spinner";

const colors = {
  primary: "bg-lime",
  danger: "bg-coral",
  plain: "bg-white",
};

interface ButtonProps extends ComponentProps<"button"> {
  color?: keyof typeof colors;
  isLoading?: boolean;
}

const Button = ({
  color = "primary",
  isLoading = false,
  type = "button",
  className = "",
  disabled,
  children,
  ...props
}: ButtonProps) => (
  <button
    type={type}
    className={`btn ${colors[color]} ${className}`}
    disabled={disabled || isLoading}
    aria-busy={isLoading}
    {...props}
  >
    {isLoading ? <Spinner className="size-5" /> : children}
  </button>
);

export default Button;
