"use client";

import { useQueryClient } from "@tanstack/react-query";
import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { apiFetch, apiRequest } from "./api";
import type { Credentials, NewUser, User } from "./types";
import { getUserData, saveUserData } from "./utils/userData";

interface Auth {
  /** True until the first check of whether the user is signed in has finished. */
  isLoading: boolean;
  /** Null if nobody is signed in. */
  user: User | null;
  /** These four throw an Error if they fail. */
  logIn: (credentials: Credentials) => Promise<void>;
  signUp: (newUser: NewUser) => Promise<void>;
  logOut: () => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
  setIntegrationKeySource: (source: string | null) => void;
}

const AuthContext = createContext<Auth | null>(null);

export const useAuth = () => {
  const auth = use(AuthContext);
  if (!auth) throw new Error("useAuth must be used inside AuthProvider");
  return auth;
};

const checkSignedIn = async () => {
  // The page can't see the sign-in cookies, but this is only kept while someone is signed in.
  const user = getUserData();
  if (!user) return null;
  try {
    return (await apiFetch("/Auth/status")).ok ? user : null;
  } catch (error) {
    console.error("Error checking whether the user is signed in:", error);
    return null;
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    let isCurrent = true;
    void checkSignedIn().then((user) => {
      if (!isCurrent) return;
      setUser(user);
      setIsLoading(false);
    });
    return () => {
      isCurrent = false;
    };
  }, []);

  const updateUser = (newUser: User | null) => {
    // Leave nothing of one user's in memory for the next.
    if (newUser?.id !== user?.id) queryClient.clear();
    saveUserData(newUser);
    setUser(newUser);
  };

  const signInWith = async (path: string, body: Credentials | NewUser) => {
    const response = await apiRequest(path, {
      method: "POST",
      body: JSON.stringify(body),
    });
    updateUser(((await response.json()) as { user: User }).user);
  };

  return (
    <AuthContext
      value={{
        isLoading,
        user,
        logIn: (credentials) => signInWith("/Auth/login", credentials),
        signUp: (newUser) => signInWith("/Auth/register", newUser),
        logOut: async () => {
          await apiRequest("/Auth/logout", { method: "POST" });
          updateUser(null);
        },
        deleteAccount: async (password) => {
          await apiRequest("/Auth/delete", {
            method: "POST",
            body: JSON.stringify({ password }),
          });
          updateUser(null);
        },
        setIntegrationKeySource: (source) => {
          if (user) updateUser({ ...user, integrationKeySource: source });
        },
      }}
    >
      {children}
    </AuthContext>
  );
};
