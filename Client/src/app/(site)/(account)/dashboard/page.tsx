"use client";

import { useState } from "react";
import { useAuth } from "@/auth";
import Chart from "@/components/Chart";
import LinkButton from "@/components/LinkButton";
import NoTransactions from "@/components/NoTransactions";
import PeriodSelector from "@/components/PeriodSelector";
import Summary from "@/components/Summary";
import TextLink from "@/components/TextLink";
import TransactionsList from "@/components/TransactionsList";
import { useTransactions } from "@/queries";
import type { PeriodType } from "@/types";

const DashboardPage = () => {
  const { user } = useAuth();
  const transactions = useTransactions();
  const [periodType, setPeriodType] = useState<PeriodType>("monthly");

  if (transactions.length === 0) return <NoTransactions />;

  // Those from a connected bank aren't stored here, so their categories can't be changed.
  const uncategorized = user?.integrationKeySource
    ? []
    : transactions.filter((t) => t.categoryId === "none");

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl sm:text-4xl">Dashboard</h1>
        <PeriodSelector value={periodType} onChange={setPeriodType} />
      </div>

      <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-2">
        {/* The key starts each kind of period from the current one. */}
        <Summary
          key={periodType}
          transactions={transactions}
          periodType={periodType}
        />

        <div className="grid grid-cols-1 gap-10 md:pt-8">
          <Chart transactions={transactions} periodType={periodType} />

          {uncategorized.length > 0 && (
            <section className="panel flex flex-wrap items-center justify-between gap-4 bg-cheek p-4">
              <p className="text-lg font-bold">
                {uncategorized.length === 1
                  ? "1 transaction has no category"
                  : `${uncategorized.length} transactions have no category`}
              </p>
              <LinkButton href="/categorise" color="white">
                Categorise
              </LinkButton>
            </section>
          )}

          <section>
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h2 className="text-xl">Recent transactions</h2>
              <TextLink href="/transactions">View all</TextLink>
            </div>
            <TransactionsList transactions={transactions.slice(0, 5)} />
          </section>
        </div>
      </div>
    </>
  );
};

export default DashboardPage;
