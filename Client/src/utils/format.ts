import dayjs from "dayjs";

const currency = new Intl.NumberFormat("en-AU", {
  style: "currency",
  currency: "AUD",
});

export const formatCurrency = (amount: number) => currency.format(amount);

/** Bank descriptions often end in a stray semicolon. */
export const formatDescription = (description: string) =>
  description.trim().replace(/\s*;$/, "");

export const formatDate = (date: string) => dayjs(date).format("MMM DD");

export const formatDateLong = (date: string) =>
  dayjs(date).format("MMMM D, YYYY");

/** Adds thousands separators to an amount as it's typed, and drops a third decimal. */
export const formatAmountInput = (value: string) => {
  const [integer = "", decimals] = value.replace(/[^0-9.]/g, "").split(".");
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return decimals === undefined
    ? grouped
    : `${grouped}.${decimals.slice(0, 2)}`;
};

export const parseAmount = (value: string) => Number(value.replaceAll(",", ""));
