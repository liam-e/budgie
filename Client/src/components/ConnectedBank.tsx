import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { FaTrash } from "react-icons/fa";
import { apiRequest } from "@/api";
import { useAuth } from "@/auth";
import type { Bank, BankAccount } from "@/banks";
import { fetchIntegrationKey, useRefetch } from "@/queries";
import { message } from "@/utils/message";
import AccountPicker from "./AccountPicker";
import Button from "./Button";
import FieldError from "./FieldError";
import PerchedPanel from "./PerchedPanel";

const ConnectedBank = ({ bank }: { bank: Bank }) => {
  const { setIntegrationKeySource } = useAuth();
  const refetchTransactions = useRefetch("transactions");
  const [problem, setProblem] = useState("");

  const find = useMutation({
    mutationFn: async () => {
      const { key, accountIds } = await fetchIntegrationKey(bank.id);
      const accounts = await bank.getAccounts(key);
      if (!accounts) {
        throw new Error(
          "Your bank no longer accepts the key. Delete it, then connect again.",
        );
      }
      return { accounts, accountIds };
    },
  });

  const change = useMutation({
    mutationFn: (accounts: BankAccount[]) =>
      apiRequest("/IntegrationKeys", {
        method: "PUT",
        body: JSON.stringify({
          source: bank.id,
          accountIds: accounts.map((a) => a.id),
        }),
      }),
    onSuccess: async () => {
      find.reset();
      await refetchTransactions();
      message("Accounts changed.");
    },
  });

  const disconnect = useMutation({
    mutationFn: () =>
      apiRequest(`/IntegrationKeys?source=${bank.id}`, { method: "DELETE" }),
    onSuccess: async () => {
      setIntegrationKeySource(null);
      await refetchTransactions();
      message("Key deleted.");
    },
    onError: () => message("The key couldn't be deleted. Try again."),
  });

  return (
    <PerchedPanel title="Bank connected" mood="quiet">
      <h2 className="mb-4 text-lg">{bank.name}</h2>
      <p className="mb-6">
        Your transactions are fetched when you open Budgie, and never stored
        here. To stop, delete the key. That also deletes the categories you
        chose for them. You can cancel the key where you made it, too.
      </p>

      {find.data ? (
        <div className="mb-8">
          <AccountPicker
            accounts={find.data.accounts}
            chosen={find.data.accountIds}
            submitText="Save accounts"
            isLoading={change.isPending}
            onSubmit={(accounts) => {
              setProblem(accounts.length ? "" : "Choose at least one account.");
              if (accounts.length) change.mutate(accounts);
            }}
          />
          <FieldError>{problem || change.error?.message}</FieldError>
        </div>
      ) : (
        <FieldError>{find.error?.message}</FieldError>
      )}

      <div className="flex flex-wrap gap-4">
        {!find.data && (
          <Button isLoading={find.isPending} onClick={() => find.mutate()}>
            Change accounts
          </Button>
        )}
        <Button
          color="danger"
          isLoading={disconnect.isPending}
          onClick={() => disconnect.mutate()}
        >
          <FaTrash aria-hidden="true" /> Delete key
        </Button>
      </div>
    </PerchedPanel>
  );
};

export default ConnectedBank;
