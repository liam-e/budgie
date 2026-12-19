import {
  Bar,
  BarChart,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PeriodType, Transaction } from "@/types";
import { sumByPeriod } from "@/utils/calc";
import { formatCurrency } from "@/utils/format";

interface ChartProps {
  transactions: Transaction[];
  periodType: PeriodType;
}

const compactDollars = new Intl.NumberFormat("en-AU", {
  style: "currency",
  currency: "AUD",
  notation: "compact",
});

const axis = {
  stroke: "#000",
  strokeWidth: 2,
  tick: { fill: "#000", stroke: "none", fontSize: 13 },
};

const Chart = ({ transactions, periodType }: ChartProps) => (
  <section className="panel p-4">
    <h2 className="mb-4 text-xl">In and out</h2>
    <ResponsiveContainer width="100%" height={240}>
      {/* More than eight periods would be too thin to read. */}
      <BarChart
        data={sumByPeriod(transactions, periodType).slice(-8)}
        barGap={0}
        margin={{ top: 4, right: 4 }}
      >
        <XAxis dataKey="name" {...axis} />
        <YAxis
          width={56}
          tickFormatter={(value: number) => compactDollars.format(value)}
          {...axis}
        />
        <Tooltip
          formatter={(value) => formatCurrency(Number(value))}
          cursor={{ fill: "#ffe93d" }}
          contentStyle={{ border: "3px solid #000", fontWeight: 700 }}
          itemStyle={{ color: "#000" }}
        />
        <Legend
          itemSorter={null}
          formatter={(name) => <span className="text-black">{name}</span>}
        />
        <Bar
          dataKey="Income"
          fill="#b4f000"
          stroke="#000"
          strokeWidth={2}
          isAnimationActive={false}
        />
        <Bar
          dataKey="Expenses"
          fill="#ff8470"
          stroke="#000"
          strokeWidth={2}
          isAnimationActive={false}
        />
      </BarChart>
    </ResponsiveContainer>
  </section>
);

export default Chart;
