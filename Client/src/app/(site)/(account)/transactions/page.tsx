"use client";

import { useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import Button from "@/components/Button";
import LinkButton from "@/components/LinkButton";
import NoTransactions from "@/components/NoTransactions";
import Select from "@/components/Select";
import TransactionsList from "@/components/TransactionsList";
import { useTransactions } from "@/queries";

const TransactionsPage = () => {
  const transactions = useTransactions();
  const [limit, setLimit] = useState(20);
  const [page, setPage] = useState(1);

  if (transactions.length === 0) return <NoTransactions />;

  const totalPages = Math.ceil(transactions.length / limit);

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl sm:text-4xl">Transactions</h1>
        <LinkButton href="/add-data">Add data</LinkButton>
      </div>

      <TransactionsList
        transactions={transactions.slice((page - 1) * limit, page * limit)}
      />

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            color="plain"
            aria-label="Previous page"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            <FaChevronLeft aria-hidden="true" />
          </Button>
          <span className="font-bold tabular-nums">
            Page {page} of {totalPages}
          </span>
          <Button
            color="plain"
            aria-label="Next page"
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
          >
            <FaChevronRight aria-hidden="true" />
          </Button>
        </div>
        <Select
          label="Per page"
          value={limit}
          onChange={(e) => {
            setLimit(Number(e.target.value));
            setPage(1);
          }}
        >
          <option>10</option>
          <option>20</option>
          <option>50</option>
        </Select>
      </div>
    </>
  );
};

export default TransactionsPage;
