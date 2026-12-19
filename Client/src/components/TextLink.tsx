import Link from "next/link";
import type { ComponentProps } from "react";

const TextLink = (props: ComponentProps<typeof Link>) => (
  <Link className="link" {...props} />
);

export default TextLink;
