import type { User } from "@/types";

const STORAGE_KEY = "userData";

/** Only in the browser. The sign-in itself is in cookies that the page can't read. */
export const getUserData = (): User | null => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? (JSON.parse(stored) as User) : null;
};

export const saveUserData = (user: User | null) => {
  if (user) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
};
