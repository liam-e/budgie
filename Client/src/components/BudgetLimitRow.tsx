import { useMutation } from "@tanstack/react-query";
import { FaTrash } from "react-icons/fa";
import { apiRequest } from "@/api";
import { useCategories, useRefetch } from "@/queries";
import type { BudgetLimit } from "@/types";
import { formatCurrency } from "@/utils/format";
import { message } from "@/utils/message";
import Button from "./Button";
import CategoryIcon from "./CategoryIcon";

interface BudgetLimitRowProps {
  limit: BudgetLimit;
  /** What was spent (negative) or earned (positive) in the category. */
  actual: number;
  canDelete: boolean;
}

const BudgetLimitRow = ({ limit, actual, canDelete }: BudgetLimitRowProps) => {
  const { getCategoryName } = useCategories();
  const refetchLimits = useRefetch("budgetLimits");
  const name = getCategoryName(limit.categoryId);

  const deletion = useMutation({
    mutationFn: () =>
      apiRequest(`/BudgetLimits/${limit.id}`, { method: "DELETE" }),
    onSuccess: async () => {
      await refetchLimits();
      message(`Deleted the limit for ${name}.`);
    },
    onError: () => message(`The limit for ${name} couldn't be deleted.`),
  });

  // A limit on spending is negative, and a goal for income is positive.
  const isSpending = limit.amount < 0;
  const target = Math.abs(limit.amount);
  const reached = Math.max(0, isSpending ? -actual : actual);
  const difference = formatCurrency(Math.abs(target - reached));
  const isOver = reached > target;

  return (
    <div className="flex items-center gap-4 p-4">
      <CategoryIcon id={limit.categoryId} />
      <div className="min-w-0 grow">
        <div className="flex flex-wrap justify-between gap-x-4">
          <span className="font-bold">{name}</span>
          <span className="tabular-nums">
            {formatCurrency(reached)} of {formatCurrency(target)}
          </span>
        </div>
        <div className="my-2 h-5 border-3">
          <div
            className={`h-full ${isSpending && isOver ? "bg-coral" : "bg-lime"} ${reached > 0 && !isOver ? "border-r-3" : ""}`}
            style={{ width: `${Math.min(100, (reached / target) * 100)}%` }}
          />
        </div>
        <span className="text-sm">
          {isSpending
            ? `${difference} ${isOver ? "over" : "left"}`
            : `${difference} ${isOver ? "more than the goal" : "to go"}`}
        </span>
      </div>
      {canDelete && (
        <Button
          color="danger"
          aria-label={`Delete the limit for ${name}`}
          isLoading={deletion.isPending}
          onClick={() => deletion.mutate()}
        >
          <FaTrash aria-hidden="true" />
        </Button>
      )}
    </div>
  );
};

export default BudgetLimitRow;
