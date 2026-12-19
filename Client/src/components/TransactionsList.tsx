import Link from "next/link";
import type { Transaction } from "@/types";
import TransactionRow from "./TransactionRow";

const TransactionsList = ({
  transactions,
}: {
  transactions: Transaction[];
}) => (
  <ul className="panel divide-y-2">
    {transactions.map((transaction) => (
      <li key={transaction.id}>
        <Link
          href={`/transactions/${transaction.id}`}
          className="block hover:bg-sun"
        >
          <TransactionRow transaction={transaction} />
        </Link>
      </li>
    ))}
  </ul>
);

export default TransactionsList;
