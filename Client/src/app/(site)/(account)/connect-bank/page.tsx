"use client";

import { useMutation } from "@tanstack/react-query";
import { useState, type SubmitEvent } from "react";
import { apiRequest } from "@/api";
import { useAuth } from "@/auth";
import { banks, type BankAccount } from "@/banks";
import { akahu } from "@/banks/akahu";
import AccountPicker from "@/components/AccountPicker";
import Button from "@/components/Button";
import ConnectedBank from "@/components/ConnectedBank";
import Field from "@/components/Field";
import FieldError from "@/components/FieldError";
import PerchedPanel from "@/components/PerchedPanel";
import { useRefetch } from "@/queries";
import type { IntegrationKey } from "@/types";
import { message } from "@/utils/message";

const ConnectBankPage = () => {
  const { user, setIntegrationKeySource } = useAuth();
  const refetchTransactions = useRefetch("transactions");
  const [bank, setBank] = useState(akahu);
  const [problem, setProblem] = useState("");

  const verify = useMutation({
    mutationFn: async (key: string) => ({
      key,
      accounts: await bank.getAccounts(key),
    }),
  });

  const connect = useMutation({
    mutationFn: ({ key, accounts }: { key: string; accounts: BankAccount[] }) =>
      apiRequest("/IntegrationKeys", {
        method: "POST",
        body: JSON.stringify({
          source: bank.id,
          key,
          accountIds: accounts.map((a) => a.id),
        } satisfies IntegrationKey),
      }),
    onSuccess: async (_, { accounts }) => {
      setIntegrationKeySource(bank.id);
      verify.reset();
      await refetchTransactions();
      message(`Connected to ${accounts.map((a) => a.name).join(", ")}.`);
    },
  });

  const connected = banks.find((b) => b.id === user?.integrationKeySource);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const tokens = new FormData(event.currentTarget).getAll("token");
    verify.mutate(tokens.map((token) => (token as string).trim()).join(" "));
  };

  if (connected) return <ConnectedBank bank={connected} />;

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
          <h3 className="mb-3">Choose your accounts</h3>
          <p className="mb-4">
            With more than one, money you move between them isn&rsquo;t counted
            as income or spending.
          </p>
          <AccountPicker
            accounts={verify.data.accounts}
            chosen={verify.data.accounts.map((a) => a.id)}
            submitText="Connect"
            isLoading={connect.isPending}
            onSubmit={(accounts) => {
              setProblem(accounts.length ? "" : "Choose at least one account.");
              if (accounts.length) {
                connect.mutate({ key: verify.data.key, accounts });
              }
            }}
          />
          <FieldError>{problem || connect.error?.message}</FieldError>
        </div>
      )}
    </PerchedPanel>
  );
};

export default ConnectBankPage;
