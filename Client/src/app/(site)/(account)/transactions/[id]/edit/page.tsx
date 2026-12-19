"use client";

import { useParams } from "next/navigation";
import PerchedPanel from "@/components/PerchedPanel";
import TransactionNotFound from "@/components/TransactionNotFound";
import TransactionForm from "@/forms/TransactionForm";
import { useTransactions } from "@/queries";

const EditTransactionPage = () => {
  const { id } = useParams<{ id: string }>();
  const transaction = useTransactions().find((t) => t.id === Number(id));

  if (!transaction) return <TransactionNotFound />;

  return (
    <PerchedPanel title="Edit transaction">
      <TransactionForm transaction={transaction} />
    </PerchedPanel>
  );
};

export default EditTransactionPage;
