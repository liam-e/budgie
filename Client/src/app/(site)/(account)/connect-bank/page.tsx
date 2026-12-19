"use client";

import { useMutation } from "@tanstack/react-query";
import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import { FaTrash } from "react-icons/fa";
import { apiRequest } from "@/api";
import logoAnz from "@/assets/images/data-sources/logo-anz.png";
import logoCommbank from "@/assets/images/data-sources/logo-commbank.png";
import logoNab from "@/assets/images/data-sources/logo-nab.png";
import logoUp from "@/assets/images/data-sources/logo-up.png";
import logoWestpac from "@/assets/images/data-sources/logo-westpac.png";
import { useAuth } from "@/auth";
import Button from "@/components/Button";
import Field from "@/components/Field";
import FieldError from "@/components/FieldError";
import PerchedPanel from "@/components/PerchedPanel";
import { useRefetch } from "@/queries";
import type { IntegrationKey } from "@/types";
import { getAccounts, upBank, type UpAccount } from "@/utils/feeds";
import { formatCurrency } from "@/utils/format";
import { message } from "@/utils/message";

const notYet: { name: string; logo: StaticImageData }[] = [
  { name: "Westpac", logo: logoWestpac },
  { name: "ANZ", logo: logoAnz },
  { name: "CommBank", logo: logoCommbank },
  { name: "NAB", logo: logoNab },
];

const ConnectBankPage = () => {
  const { user, setIntegrationKeySource } = useAuth();
  const refetchTransactions = useRefetch("transactions");
  const [key, setKey] = useState("");

  const verify = useMutation({
    mutationFn: () => getAccounts(upBank, key.trim()),
  });

  const connect = useMutation({
    mutationFn: ({ id }: UpAccount) =>
      apiRequest("/IntegrationKeys", {
        method: "POST",
        body: JSON.stringify({
          source: upBank.id,
          key: key.trim(),
          accountId: id,
        } satisfies IntegrationKey),
      }),
    onSuccess: async (_, { attributes }) => {
      setIntegrationKeySource(upBank.id);
      setKey("");
      verify.reset();
      await refetchTransactions();
      message(`Connected to ${attributes.displayName}.`);
    },
  });

  const disconnect = useMutation({
    mutationFn: () =>
      apiRequest(`/IntegrationKeys?source=${upBank.id}`, { method: "DELETE" }),
    onSuccess: async () => {
      setIntegrationKeySource(null);
      await refetchTransactions();
      message("Key deleted. You can also cancel it in the Up app.");
    },
    onError: () => message("The key couldn't be deleted. Try again."),
  });

  return (
    <PerchedPanel title="Connect a bank" mood="quiet">
      <div className="mb-4 flex items-center gap-3">
        <Image src={logoUp} alt="" className="size-12 object-contain" />
        <h2 className="text-xl">Up</h2>
      </div>

      {user?.integrationKeySource === upBank.id ? (
        <>
          <p className="mb-6">
            Connected. Your key is encrypted, and your transactions go straight
            from Up to this browser.
          </p>
          <Button
            color="danger"
            isLoading={disconnect.isPending}
            onClick={() => disconnect.mutate()}
          >
            <FaTrash aria-hidden="true" /> Delete key
          </Button>
        </>
      ) : (
        <>
          <form
            className="flex flex-col items-start gap-5"
            onSubmit={(event) => {
              event.preventDefault();
              verify.mutate();
            }}
          >
            <Field
              label="Personal access token"
              type="password"
              autoComplete="off"
              hint="Make one in the Up app. It isn't your login, and you can cancel it there at any time. Budgie encrypts it before storing it."
              required
              value={key}
              onChange={(e) => {
                setKey(e.target.value);
                verify.reset();
              }}
              error={
                verify.data === null
                  ? "Up didn't accept that token. Check it and try again."
                  : verify.isError
                    ? "Up can't be reached. Check your connection."
                    : undefined
              }
            />
            <Button type="submit" isLoading={verify.isPending}>
              Find accounts
            </Button>
          </form>

          {verify.data && (
            <div className="mt-8">
              <h3 className="mb-3">Choose an account</h3>
              <div className="flex flex-col items-start gap-3">
                {verify.data.map((account) => (
                  <Button
                    key={account.id}
                    color="plain"
                    disabled={connect.isPending}
                    onClick={() => connect.mutate(account)}
                  >
                    {account.attributes.displayName},{" "}
                    {formatCurrency(Number(account.attributes.balance.value))}
                  </Button>
                ))}
              </div>
              <FieldError>{connect.error?.message}</FieldError>
            </div>
          )}
        </>
      )}

      <div className="mt-10 border-t-3 pt-5">
        <h2 className="mb-3 text-base">Not available yet</h2>
        <ul className="flex flex-wrap gap-x-6 gap-y-3">
          {notYet.map(({ name, logo }) => (
            <li key={name} className="flex items-center gap-2">
              <Image src={logo} alt="" className="size-8 object-contain" />
              {name}
            </li>
          ))}
        </ul>
      </div>
    </PerchedPanel>
  );
};

export default ConnectBankPage;
