import { useBudgetLimits } from "@/queries";
import type { PeriodType, Transaction } from "@/types";
import { sumByCategory } from "@/utils/calc";
import BudgetLimitRow from "./BudgetLimitRow";

interface BudgetLimitsProps {
  /** Only those in the period that the limits are compared with. */
  transactions: Transaction[];
  periodType: PeriodType;
  canDelete?: boolean;
}

const BudgetLimits = ({
  transactions,
  periodType,
  canDelete = false,
}: BudgetLimitsProps) => {
  const limits = useBudgetLimits().filter((l) => l.periodType === periodType);
  const sums = sumByCategory(transactions);

  if (limits.length === 0) return <p>No {periodType} limits set.</p>;

  return (
    <ul className="panel divide-y-3">
      {limits.map((limit) => (
        <li key={limit.id}>
          <BudgetLimitRow
            limit={limit}
            actual={sums.get(limit.categoryId) ?? 0}
            canDelete={canDelete}
          />
        </li>
      ))}
    </ul>
  );
};

export default BudgetLimits;
