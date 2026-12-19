import Link from "next/link";
import type { ComponentProps } from "react";

interface LinkButtonProps extends ComponentProps<typeof Link> {
  color?: "lime" | "white";
}

const LinkButton = ({
  color = "lime",
  className = "",
  ...props
}: LinkButtonProps) => (
  <Link
    className={`btn ${color === "lime" ? "bg-lime" : "bg-white"} ${className}`}
    {...props}
  />
);

export default LinkButton;
