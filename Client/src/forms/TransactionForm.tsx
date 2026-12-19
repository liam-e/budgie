"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { apiRequest } from "@/api";
import Button from "@/components/Button";
import CategorySelector from "@/components/CategorySelector";
import Field from "@/components/Field";
import FieldError from "@/components/FieldError";
import { useCategories, useRefetch } from "@/queries";
import type { Category, NewTransaction, Transaction } from "@/types";
import { formatAmountInput, parseAmount } from "@/utils/format";
import { message } from "@/utils/message";

interface FormValues {
  date: string;
  description: string;
  category: Category | null;
  amount: string;
}

/** Adds a transaction, or changes the one it's given. */
const TransactionForm = ({ transaction }: { transaction?: Transaction }) => {
  const { categories } = useCategories();
  const refetchTransactions = useRefetch("transactions");
  const router = useRouter();

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      date: transaction?.date ?? "",
      description: transaction?.description ?? "",
      category:
        categories.find((c) => c.id === transaction?.categoryId) ?? null,
      amount: transaction
        ? formatAmountInput(Math.abs(transaction.amount).toFixed(2))
        : "",
    },
  });
  const category = useWatch({ control, name: "category" });

  // The category decides whether money went out. A transfer can go either way, so it stays as it was.
  const isNegative =
    category?.transactionTypeId === "expense" ||
    (category?.transactionTypeId !== "credit" &&
      (transaction?.amount ?? 0) < 0);

  const onSubmit = async (values: FormValues) => {
    if (!values.category) return;
    const amount = parseAmount(values.amount);
    const newTransaction: NewTransaction = {
      date: values.date,
      description: values.description,
      amount: isNegative ? -amount : amount,
      currency: transaction?.currency ?? "AUD",
      categoryId: values.category.id,
    };

    try {
      if (transaction) {
        await apiRequest(`/Transactions/${transaction.id}`, {
          method: "PUT",
          body: JSON.stringify({ ...transaction, ...newTransaction }),
        });
      } else {
        await apiRequest("/Transactions", {
          method: "POST",
          body: JSON.stringify(newTransaction),
        });
      }
      await refetchTransactions();
      message(transaction ? "Transaction saved." : "Transaction added.");
      if (transaction) {
        router.push(`/transactions/${transaction.id}`);
      } else {
        reset();
      }
    } catch (error) {
      console.error("Error saving the transaction:", error);
      setError("root", {
        message:
          error instanceof Error && !(error instanceof TypeError)
            ? error.message
            : "Budgie can't be reached. Check your connection and try again.",
      });
    }
  };

  return (
    <form
      className="grid gap-5 sm:grid-cols-2"
      onSubmit={handleSubmit(onSubmit)}
    >
      <Field
        label="Date"
        type="date"
        error={errors.date?.message}
        {...register("date", { required: "Enter the date" })}
      />
      <Field
        label="Description"
        error={errors.description?.message}
        {...register("description", { required: "Enter a description" })}
      />
      <Controller
        control={control}
        name="category"
        rules={{ required: "Choose a category" }}
        render={({ field }) => (
          <CategorySelector
            label="Category"
            value={field.value}
            onChange={field.onChange}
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
            hint={
              category
                ? `Saved as money ${isNegative ? "out" : "in"}.`
                : undefined
            }
            error={errors.amount?.message}
            {...field}
            onChange={(e) => field.onChange(formatAmountInput(e.target.value))}
          />
        )}
      />
      <div className="flex flex-col items-start gap-4 sm:col-span-2">
        <FieldError>{errors.root?.message}</FieldError>
        <Button type="submit" isLoading={isSubmitting}>
          {transaction ? "Save changes" : "Add transaction"}
        </Button>
      </div>
    </form>
  );
};

export default TransactionForm;
