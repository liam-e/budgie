import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/api";
import { useRefetch } from "@/queries";
import type { Category, Transaction } from "@/types";
import { message } from "@/utils/message";
import CategorySelector from "./CategorySelector";
import TransactionRow from "./TransactionRow";

const CategorizeRow = ({ transaction }: { transaction: Transaction }) => {
  const refetchTransactions = useRefetch("transactions");

  const update = useMutation({
    mutationFn: (category: Category) =>
      apiRequest(`/Transactions/${transaction.id}`, {
        method: "PUT",
        body: JSON.stringify({ ...transaction, categoryId: category.id }),
      }),
    onSuccess: async (_, category) => {
      await refetchTransactions();
      message(`Category set to ${category.name}.`);
    },
  });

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
