import { useCategories } from "@/queries";
import type { Transaction } from "@/types";
import { sumByCategory } from "@/utils/calc";
import { formatCurrency } from "@/utils/format";
import CategoryIcon from "./CategoryIcon";

const TopExpenses = ({ transactions }: { transactions: Transaction[] }) => {
  const { getCategoryName } = useCategories();

  const top = [...sumByCategory(transactions)]
    .filter(([, amount]) => amount < 0)
    .sort(([, a], [, b]) => a - b)
    .slice(0, 4);

  if (top.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="mb-4 text-xl">Most spent on</h2>
      <ul className="panel divide-y-2">
        {top.map(([categoryId, amount]) => (
          <li key={categoryId} className="flex items-center gap-3 px-4 py-2.5">
            <CategoryIcon id={categoryId} />
            <span className="grow">{getCategoryName(categoryId)}</span>
            <span className="font-bold tabular-nums">
              {formatCurrency(-amount)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default TopExpenses;
