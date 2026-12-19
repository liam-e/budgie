"use client";

import { useMutation } from "@tanstack/react-query";
import { useState, type SubmitEvent } from "react";
import { FaTrash } from "react-icons/fa";
import { apiRequest } from "@/api";
import { useAuth } from "@/auth";
import { banks, type BankAccount } from "@/banks";
import { akahu } from "@/banks/akahu";
import Button from "@/components/Button";
import Field from "@/components/Field";
import FieldError from "@/components/FieldError";
import PerchedPanel from "@/components/PerchedPanel";
import { useRefetch } from "@/queries";
import type { IntegrationKey } from "@/types";
import { formatCurrency } from "@/utils/format";
import { message } from "@/utils/message";

const ConnectBankPage = () => {
  const { user, setIntegrationKeySource } = useAuth();
  const refetchTransactions = useRefetch("transactions");
  const [bank, setBank] = useState(akahu);

  const verify = useMutation({
    mutationFn: async (key: string) => ({
      key,
      accounts: await bank.getAccounts(key),
    }),
  });

  const connect = useMutation({
    mutationFn: ({ key, account }: { key: string; account: BankAccount }) =>
      apiRequest("/IntegrationKeys", {
        method: "POST",
        body: JSON.stringify({
          source: bank.id,
          key,
          accountId: account.id,
        } satisfies IntegrationKey),
      }),
    onSuccess: async (_, { account }) => {
      setIntegrationKeySource(bank.id);
      verify.reset();
      await refetchTransactions();
      message(`Connected to ${account.name}.`);
    },
  });

  const connected = banks.find((b) => b.id === user?.integrationKeySource);

  const disconnect = useMutation({
    mutationFn: (source: string) =>
      apiRequest(`/IntegrationKeys?source=${source}`, { method: "DELETE" }),
    onSuccess: async () => {
      setIntegrationKeySource(null);
      await refetchTransactions();
      message("Key deleted.");
    },
    onError: () => message("The key couldn't be deleted. Try again."),
  });

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const tokens = new FormData(event.currentTarget).getAll("token");
    verify.mutate(tokens.map((token) => (token as string).trim()).join(" "));
  };

  if (connected) {
    return (
      <PerchedPanel title="Bank connected" mood="quiet">
        <h2 className="mb-4 text-lg">{connected.name}</h2>
        <p className="mb-6">
          Your transactions are fetched each time you open Budgie, and never
          stored here. To stop, delete the key. You can also cancel it where you
          made it.
        </p>
        <Button
          color="danger"
          isLoading={disconnect.isPending}
          onClick={() => disconnect.mutate(connected.id)}
        >
          <FaTrash aria-hidden="true" /> Delete key
        </Button>
      </PerchedPanel>
    );
  }

  return (
    <PerchedPanel title="Connect a bank" mood="quiet">
      <h2 id="bank-label" className="mb-1.5 font-sans font-bold">
        Where is your account?
      </h2>
      <div
        role="radiogroup"
        aria-labelledby="bank-label"
        className="mb-6 divide-y-3 border-3"
      >
        {banks.map((b) => (
          <label
            key={b.id}
            className="flex cursor-pointer items-center gap-3 p-3 hover:bg-sun has-checked:bg-lime"
          >
            <input
              type="radio"
              name="bank"
              className="size-5 shrink-0 accent-black"
              checked={b.id === bank.id}
              onChange={() => {
                setBank(b);
                verify.reset();
              }}
            />
            {b.name}
          </label>
        ))}
      </div>

      <form
        key={bank.id}
        className="flex flex-col gap-5"
        onSubmit={handleSubmit}
      >
        <p>{bank.help} Budgie encrypts what you enter before storing it.</p>
        {bank.tokens.map((label) => (
          <Field
            key={label}
            label={label}
            name="token"
            type="password"
            autoComplete="off"
            required
          />
        ))}
        <FieldError>
          {verify.data?.accounts === null
            ? "That wasn't accepted. Check that you copied all of it, and try again."
            : verify.isError &&
              "The bank can't be reached. Check your connection and try again."}
        </FieldError>
        <Button
          type="submit"
          className="self-start"
          isLoading={verify.isPending}
        >
          Find accounts
        </Button>
      </form>

      {verify.data?.accounts && (
        <div className="mt-8">
          <h3 className="mb-3">Choose an account</h3>
          {verify.data.accounts.length === 0 && (
            <p>
              There are none with transactions. Connect one, then try again.
            </p>
          )}
          <div className="flex flex-col items-start gap-3">
            {verify.data.accounts.map((account) => (
              <Button
                key={account.id}
                color="plain"
                disabled={connect.isPending}
                onClick={() =>
                  connect.mutate({ key: verify.data.key, account })
                }
              >
                {account.name}, {formatCurrency(account.balance)}
              </Button>
            ))}
          </div>
          <FieldError>{connect.error?.message}</FieldError>
        </div>
      )}
    </PerchedPanel>
  );
};

export default ConnectBankPage;
