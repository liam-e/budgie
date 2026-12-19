"use client";

import CategorizeRow from "@/components/CategorizeRow";
import LinkButton from "@/components/LinkButton";
import PerchedPanel from "@/components/PerchedPanel";
import { useTransactions } from "@/queries";

// Two years from a bank can leave hundreds without one.
const MOST = 50;

const CategorisePage = () => {
  const uncategorized = useTransactions().filter(
    (t) => t.categoryId === "none",
  );

  if (uncategorized.length === 0) {
    return (
      <PerchedPanel title="All sorted">
        <p className="mb-6">Every transaction has a category.</p>
        <LinkButton href="/dashboard">Go to dashboard</LinkButton>
      </PerchedPanel>
    );
  }

  return (
    <>
      <h1 className="mb-8 text-3xl sm:text-4xl">Categorise transactions</h1>
      {uncategorized.length > MOST && (
        <p className="mb-4">
          These are the newest {MOST} of {uncategorized.length}.
        </p>
      )}
      <ul className="panel divide-y-2">
        {uncategorized.slice(0, MOST).map((transaction) => (
          <li key={transaction.id}>
            <CategorizeRow transaction={transaction} />
          </li>
        ))}
      </ul>
    </>
  );
};

export default CategorisePage;
