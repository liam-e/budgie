import dayjs, { type Dayjs } from "dayjs";
import type { PeriodType, Transaction } from "@/types";

export interface DateRange {
  start: Dayjs;
  end: Dayjs;
}

/** The week, month, quarter or year that a date falls in. */
export const getPeriodContaining = (
  date: Dayjs,
  periodType: PeriodType,
): DateRange => {
  switch (periodType) {
    case "weekly":
      return { start: date.startOf("week"), end: date.endOf("week") };
    case "monthly":
      return { start: date.startOf("month"), end: date.endOf("month") };
    case "quarterly": {
      const start = date.startOf("month").subtract(date.month() % 3, "month");
      return { start, end: start.add(2, "month").endOf("month") };
    }
    case "annual":
      return { start: date.startOf("year"), end: date.endOf("year") };
  }
};

/** The current period, or one before it: an offset of -1 is the previous one. */
export const getPeriod = (periodType: PeriodType, offset = 0): DateRange => {
  const now = dayjs();
  const shifted = {
    weekly: () => now.add(offset, "week"),
    monthly: () => now.add(offset, "month"),
    quarterly: () => now.add(offset * 3, "month"),
    annual: () => now.add(offset, "year"),
  }[periodType]();
  return getPeriodContaining(shifted, periodType);
};

const getQuarterName = (start: Dayjs) =>
  `Q${start.month() / 3 + 1} ${start.year()}`;

export const formatPeriod = (
  { start, end }: DateRange,
  periodType: PeriodType,
) => {
  switch (periodType) {
    case "weekly":
      return `${start.format("MMM D")} – ${end.format("MMM D, YYYY")}`;
    case "monthly":
      return start.format("MMMM YYYY");
    case "quarterly":
      return getQuarterName(start);
    case "annual":
      return start.format("YYYY");
  }
};

/** Short enough for a chart's axis. */
export const formatPeriodShort = (start: Dayjs, periodType: PeriodType) => {
  switch (periodType) {
    case "weekly":
      return start.format("MMM D");
    case "monthly":
      return start.format("MMM YY");
    case "quarterly":
      return getQuarterName(start);
    case "annual":
      return start.format("YYYY");
  }
};

export const filterByDateRange = (
  transactions: Transaction[],
  { start, end }: DateRange,
) =>
  transactions.filter(({ date }) => {
    const day = dayjs(date);
    return !day.isBefore(start) && !day.isAfter(end);
  });
