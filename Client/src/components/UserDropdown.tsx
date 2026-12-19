"use client";

import type { Route } from "next";
import Link from "next/link";
import { FaChevronDown, FaUser } from "react-icons/fa";
import { useAuth } from "@/auth";
import { useDropdown } from "@/hooks";
import { message } from "@/utils/message";
import Button from "./Button";

const links: { href: Route; text: string }[] = [
  { href: "/add-data", text: "Add data" },
  { href: "/budget-limits", text: "Budget limits" },
  { href: "/categories", text: "Categories" },
  { href: "/privacy", text: "Privacy" },
  { href: "/delete-account", text: "Delete account" },
];

const itemClass =
  "block w-full border-b-3 px-4 py-3 text-left font-bold last:border-b-0 hover:bg-sun";

const UserDropdown = () => {
  const { user, logOut } = useAuth();
  const { isOpen, setIsOpen, ref } = useDropdown();

  const handleLogOut = async () => {
    try {
      await logOut();
    } catch (error) {
      console.error(error);
      message("You're still logged in. Check your connection and try again.");
    }
  };

  return (
    <div className="relative" ref={ref}>
      <Button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label="Account menu"
      >
        <FaUser aria-hidden="true" />
        <span className="hidden sm:inline">{user?.firstName}</span>
        <FaChevronDown size={12} aria-hidden="true" />
      </Button>

      {isOpen && (
        <div className="panel absolute right-0 top-full z-20 mt-2 w-44">
          {links.map(({ href, text }) => (
            <Link
              key={href}
              href={href}
              className={itemClass}
              onClick={() => setIsOpen(false)}
            >
              {text}
            </Link>
          ))}
          <button type="button" className={itemClass} onClick={handleLogOut}>
            Log out
          </button>
        </div>
      )}
    </div>
  );
};

export default UserDropdown;
