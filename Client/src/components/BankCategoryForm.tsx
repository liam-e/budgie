import { useCategories, useSetCategory } from "@/queries";
import type { Transaction } from "@/types";
import CategorySelector from "./CategorySelector";

const BankCategoryForm = ({ transaction }: { transaction: Transaction }) => {
  const { categories } = useCategories();
  const update = useSetCategory(transaction);

  return (
    <CategorySelector
      label="Change category"
      value={categories.find((c) => c.id === transaction.categoryId) ?? null}
      onChange={(category) => update.mutate(category)}
      type={transaction.amount > 0 ? "credit" : "expense"}
      error={update.error?.message}
    />
  );
};

export default BankCategoryForm;
