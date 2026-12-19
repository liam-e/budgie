"use client";

import { useState, type SubmitEvent } from "react";
import { useAuth } from "@/auth";
import Button from "@/components/Button";
import Field from "@/components/Field";
import PerchedPanel from "@/components/PerchedPanel";

const DeleteAccountPage = () => {
  const { deleteAccount } = useAuth();
  const [error, setError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password");
    setError("");
    setIsDeleting(true);
    try {
      await deleteAccount(password as string);
    } catch (problem) {
      setError(
        problem instanceof Error && !(problem instanceof TypeError)
          ? problem.message
          : "Budgie can't be reached. Check your connection and try again.",
      );
      setIsDeleting(false);
    }
  };

  return (
    <PerchedPanel title="Delete account" mood="worried">
      <p className="mb-6">
        This deletes your name, email, transactions, budget limits, bank key and
        chosen categories from Budgie&rsquo;s server. It can&rsquo;t be undone.
        Your bank and Akahu aren&rsquo;t changed: cancel the key there too.
      </p>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
        <Field
          label="Budgie password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          error={error}
        />
        <Button
          type="submit"
          color="danger"
          className="self-start"
          isLoading={isDeleting}
        >
          Delete everything
        </Button>
      </form>
    </PerchedPanel>
  );
};

export default DeleteAccountPage;
