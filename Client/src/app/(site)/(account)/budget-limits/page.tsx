"use client";

import { useState } from "react";
import BudgetLimits from "@/components/BudgetLimits";
import PeriodSelector from "@/components/PeriodSelector";
import BudgetLimitForm from "@/forms/BudgetLimitForm";
import { useTransactions } from "@/queries";
import type { PeriodType } from "@/types";
import { filterByDateRange, getPeriod } from "@/utils/dates";

const BudgetLimitsPage = () => {
  const transactions = useTransactions();
  const [periodType, setPeriodType] = useState<PeriodType>("monthly");

  return (
    <div className="mx-auto grid max-w-3xl gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl sm:text-4xl">Budget limits</h1>
        <PeriodSelector value={periodType} onChange={setPeriodType} />
      </div>
      <BudgetLimitForm periodType={periodType} />
      <BudgetLimits
        transactions={filterByDateRange(transactions, getPeriod(periodType))}
        periodType={periodType}
        canDelete
      />
    </div>
  );
};

export default BudgetLimitsPage;
