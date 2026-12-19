"use client";

import { useAuth } from "@/auth";
import LinkButton from "./LinkButton";
import Logo from "./Logo";
import NavBarLink from "./NavBarLink";
import UserDropdown from "./UserDropdown";

const Navbar = () => {
  const { user } = useAuth();

  return (
    <header className="border-b-3 bg-white">
      <nav className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Logo />
        <div className="flex items-center gap-1 sm:gap-3">
          {user ? (
            <>
              <NavBarLink href="/dashboard">Dashboard</NavBarLink>
              <NavBarLink href="/transactions">Transactions</NavBarLink>
              <UserDropdown />
            </>
          ) : (
            <>
              <NavBarLink href="/privacy">Privacy</NavBarLink>
              <NavBarLink href="/login">Log in</NavBarLink>
              <LinkButton href="/register">Create account</LinkButton>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
