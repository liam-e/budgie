import { Controller, useForm } from "react-hook-form";
import { apiRequest } from "@/api";
import Button from "@/components/Button";
import CategorySelector from "@/components/CategorySelector";
import Field from "@/components/Field";
import FieldError from "@/components/FieldError";
import { useBudgetLimits, useRefetch } from "@/queries";
import type { Category, NewBudgetLimit, PeriodType } from "@/types";
import { formatAmountInput, parseAmount } from "@/utils/format";

interface FormValues {
  category: Category | null;
  amount: string;
}

const BudgetLimitForm = ({ periodType }: { periodType: PeriodType }) => {
  const limits = useBudgetLimits();
  const refetchLimits = useRefetch("budgetLimits");
  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ defaultValues: { category: null, amount: "" } });

  const onSubmit = async ({ category, amount }: FormValues) => {
    if (!category) return;
    const value = parseAmount(amount);
    const limit: NewBudgetLimit = {
      categoryId: category.id,
      periodType,
      amount: category.transactionTypeId === "expense" ? -value : value,
    };
    try {
      await apiRequest("/BudgetLimits", {
        method: "POST",
        body: JSON.stringify(limit),
      });
      await refetchLimits();
      reset();
    } catch (error) {
      console.error("Error adding the limit:", error);
      setError("root", { message: "The limit couldn't be added. Try again." });
    }
  };

  return (
    <form
      className="panel grid items-start gap-5 p-5 sm:grid-cols-[1fr_10rem_auto]"
      onSubmit={handleSubmit(onSubmit)}
    >
      <Controller
        control={control}
        name="category"
        rules={{ required: "Choose a category" }}
        render={({ field }) => (
          <CategorySelector
            label="Category"
            value={field.value}
            onChange={field.onChange}
            exclude={
              new Set(
                limits
                  .filter((l) => l.periodType === periodType)
                  .map((l) => l.categoryId),
              )
            }
            error={errors.category?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="amount"
        rules={{
          validate: (value) => parseAmount(value) > 0 || "Enter an amount",
        }}
        render={({ field }) => (
          <Field
            label="Amount ($)"
            inputMode="decimal"
            error={errors.amount?.message}
            {...field}
            onChange={(e) => field.onChange(formatAmountInput(e.target.value))}
          />
        )}
      />
      <Button type="submit" className="sm:mt-7.5" isLoading={isSubmitting}>
        Add limit
      </Button>
      <FieldError>{errors.root?.message}</FieldError>
    </form>
  );
};

export default BudgetLimitForm;
