"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

interface NavBarLinkProps {
  href: Route;
  children: ReactNode;
}

const NavBarLink = ({ href, children }: NavBarLinkProps) => {
  const isActive = usePathname().startsWith(href);

  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={`px-2 py-2 text-sm font-bold sm:px-3 sm:text-base ${
        isActive ? "bg-black text-sun" : "hover:bg-sun"
      }`}
    >
      {children}
    </Link>
  );
};

export default NavBarLink;
