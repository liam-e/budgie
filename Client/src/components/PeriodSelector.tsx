import type { PeriodType } from "@/types";
import Select from "./Select";

interface PeriodSelectorProps {
  value: PeriodType;
  onChange: (periodType: PeriodType) => void;
}

const PeriodSelector = ({ value, onChange }: PeriodSelectorProps) => (
  <Select
    label="Period"
    value={value}
    onChange={(e) => onChange(e.target.value as PeriodType)}
  >
    <option value="weekly">Weekly</option>
    <option value="monthly">Monthly</option>
    <option value="quarterly">Quarterly</option>
    <option value="annual">Annual</option>
  </Select>
);

export default PeriodSelector;
