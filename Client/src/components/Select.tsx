import { useId, type ComponentProps } from "react";

const Select = ({
  label,
  ...props
}: ComponentProps<"select"> & { label: string }) => {
  const id = useId();

  return (
    <div className="flex items-center gap-2">
      <label htmlFor={id} className="font-bold">
        {label}
      </label>
      <select id={id} className="field w-auto" {...props} />
    </div>
  );
};

export default Select;
