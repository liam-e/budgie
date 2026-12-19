import { useSetCategory } from "@/queries";
import type { Transaction } from "@/types";
import CategorySelector from "./CategorySelector";
import TransactionRow from "./TransactionRow";

const CategorizeRow = ({ transaction }: { transaction: Transaction }) => {
  const update = useSetCategory(transaction);

  return (
    <div className="grid grid-cols-1 items-center sm:grid-cols-[1fr_17rem]">
      <TransactionRow transaction={transaction} />
      <div className="px-4 pb-4 sm:py-3 sm:pl-0">
        <CategorySelector
          label="Category"
          value={update.variables ?? null}
          onChange={(category) => update.mutate(category)}
          type={transaction.amount > 0 ? "credit" : "expense"}
          error={update.error?.message}
        />
      </div>
    </div>
  );
};

export default CategorizeRow;
