"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/auth";
import Loading from "./Loading";

/** Shows its children only to someone who is signed in, and sends anyone else to log in. */
const AuthGate = ({ children }: { children: ReactNode }) => {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const isSignedOut = !isLoading && !user;

  useEffect(() => {
    if (isSignedOut) router.replace("/login");
  }, [isSignedOut, router]);

  return user ? children : <Loading />;
};

export default AuthGate;
