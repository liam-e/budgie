"use client";

import { useMutation } from "@tanstack/react-query";
import type { Route } from "next";
import { useParams, useRouter } from "next/navigation";
import { FaEdit, FaTrash } from "react-icons/fa";
import { apiRequest } from "@/api";
import { useAuth } from "@/auth";
import BankCategoryForm from "@/components/BankCategoryForm";
import Button from "@/components/Button";
import CategoryIcon from "@/components/CategoryIcon";
import LinkButton from "@/components/LinkButton";
import PerchedPanel from "@/components/PerchedPanel";
import TransactionNotFound from "@/components/TransactionNotFound";
import { useCategories, useRefetch, useTransactions } from "@/queries";
import {
  formatCurrency,
  formatDateLong,
  formatDescription,
} from "@/utils/format";
import { message } from "@/utils/message";

const TransactionPage = () => {
  const { id } = useParams<{ id: string }>();
  const transaction = useTransactions().find((t) => t.id === Number(id));
  const { getCategoryName } = useCategories();
  const { user } = useAuth();
  const refetchTransactions = useRefetch("transactions");
  const router = useRouter();

  const deletion = useMutation({
    mutationFn: () => apiRequest(`/Transactions/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      message("Transaction deleted.");
      router.push("/transactions");
      return refetchTransactions();
    },
    onError: () => message("The transaction couldn't be deleted. Try again."),
  });

  if (!transaction) return <TransactionNotFound />;

  // Those from a connected bank aren't stored here, so only their category can be changed.
  const isFromBank = !!user?.integrationKeySource;

  return (
    <PerchedPanel title={formatCurrency(transaction.amount)}>
      <dl className="mb-8 divide-y-2 border-y-2">
        <div className="grid grid-cols-[7rem_1fr] py-3">
          <dt className="font-bold">Date</dt>
          <dd>{formatDateLong(transaction.date)}</dd>
        </div>
        <div className="grid grid-cols-[7rem_1fr] py-3">
          <dt className="font-bold">Description</dt>
          <dd className="break-words">
            {formatDescription(transaction.description)}
          </dd>
        </div>
        <div className="grid grid-cols-[7rem_1fr] items-center py-3">
          <dt className="font-bold">Category</dt>
          <dd className="flex items-center gap-2">
            <CategoryIcon id={transaction.categoryId} />
            {getCategoryName(transaction.categoryId)}
          </dd>
        </div>
      </dl>

      {transaction.isInternal && (
        <p className="mb-6">
          This looks like money moved between your own accounts, so it
          isn&rsquo;t counted as income or spending. If it&rsquo;s something
          else, choose a category.
        </p>
      )}

      {isFromBank ? (
        <BankCategoryForm transaction={transaction} />
      ) : (
        <div className="flex gap-4">
          <LinkButton href={`/transactions/${transaction.id}/edit` as Route}>
            <FaEdit aria-hidden="true" /> Edit
          </LinkButton>
          <Button
            color="danger"
            isLoading={deletion.isPending}
            onClick={() => deletion.mutate()}
          >
            <FaTrash aria-hidden="true" /> Delete
          </Button>
        </div>
      )}
    </PerchedPanel>
  );
};

export default TransactionPage;
