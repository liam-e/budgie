import { useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import type { PeriodType, Transaction } from "@/types";
import { sumExpenses, sumIncome } from "@/utils/calc";
import { filterByDateRange, formatPeriod, getPeriod } from "@/utils/dates";
import { formatCurrency } from "@/utils/format";
import BudgetLimits from "./BudgetLimits";
import Budgie from "./Budgie";
import Button from "./Button";
import TextLink from "./TextLink";
import TopExpenses from "./TopExpenses";

const OLDEST_OFFSET = -12;

interface SummaryProps {
  transactions: Transaction[];
  periodType: PeriodType;
}

const Summary = ({ transactions, periodType }: SummaryProps) => {
  const [offset, setOffset] = useState(0);

  const period = getPeriod(periodType, offset);
  const current = filterByDateRange(transactions, period);
  const previous = filterByDateRange(
    transactions,
    getPeriod(periodType, offset - 1),
  );

  const income = sumIncome(current);
  const expenses = sumExpenses(current);
  const kept = income - expenses;
  const previousIncome = sumIncome(previous);
  const change =
    previousIncome === 0
      ? null
      : ((income - previousIncome) / previousIncome) * 100;

  const isEmpty = current.length === 0;
  const isOverspent = kept < 0;

  return (
    <div>
      {/* The budgie's mood follows the money. */}
      <div className="flex items-end gap-3">
        <p className="mb-6 grow text-xl font-extrabold">
          {isEmpty
            ? "Nothing in or out."
            : isOverspent
              ? `You spent ${formatCurrency(-kept)} more than came in.`
              : `You kept ${formatCurrency(kept)}.`}
        </p>
        <Budgie
          size={130}
          mood={isEmpty ? "asleep" : isOverspent ? "worried" : "happy"}
          className="mr-6"
        />
      </div>

      <section className="panel">
        <div className="flex items-center justify-between gap-3 border-b-3 p-4 pr-32">
          <h2 className="text-lg">{formatPeriod(period, periodType)}</h2>
        </div>

        <dl className="divide-y-3">
          <div className="flex justify-between bg-lime p-4">
            <dt className="font-bold">Income</dt>
            <dd className="text-right font-bold tabular-nums">
              {formatCurrency(income)}
              {change !== null && (
                <span className="block text-sm font-normal">
                  {change >= 0 ? "Up" : "Down"} {Math.abs(change).toFixed(0)}%
                  from the period before
                </span>
              )}
            </dd>
          </div>
          <div className="flex justify-between bg-coral p-4">
            <dt className="font-bold">Expenses</dt>
            <dd className="font-bold tabular-nums">
              {formatCurrency(expenses)}
            </dd>
          </div>
        </dl>

        <div className="flex justify-between gap-3 border-t-3 p-4">
          <Button
            color="plain"
            disabled={offset <= OLDEST_OFFSET}
            onClick={() => setOffset(offset - 1)}
          >
            <FaChevronLeft aria-hidden="true" /> Earlier
          </Button>
          <Button
            color="plain"
            disabled={offset >= 0}
            onClick={() => setOffset(offset + 1)}
          >
            Later <FaChevronRight aria-hidden="true" />
          </Button>
        </div>
      </section>

      {!isEmpty && <TopExpenses transactions={current} />}

      <section className="mt-10">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 className="text-xl">Limits</h2>
          <TextLink href="/budget-limits">Change limits</TextLink>
        </div>
        <BudgetLimits transactions={current} periodType={periodType} />
      </section>
    </div>
  );
};

export default Summary;
