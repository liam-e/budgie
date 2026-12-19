import { useId } from "react";
import { FaChevronDown } from "react-icons/fa";
import { useDropdown } from "@/hooks";
import { useCategories } from "@/queries";
import type { Category } from "@/types";
import CategoryIcon from "./CategoryIcon";
import FieldError from "./FieldError";

interface CategorySelectorProps {
  label: string;
  value: Category | null;
  onChange: (category: Category) => void;
  /** Offers only one kind of category. Leave it out for both. */
  type?: "expense" | "credit";
  exclude?: Set<string>;
  error?: string;
}

const CategorySelector = ({
  label,
  value,
  onChange,
  type,
  exclude,
  error,
}: CategorySelectorProps) => {
  const { categories } = useCategories();
  const { isOpen, setIsOpen, ref } = useDropdown();
  const labelId = useId();
  const buttonId = useId();

  const options = categories.filter(
    (c) =>
      (type
        ? c.transactionTypeId === type
        : ["expense", "credit"].includes(c.transactionTypeId)) &&
      // Not the main categories that others are grouped under
      !categories.some((other) => other.parentId === c.id) &&
      !exclude?.has(c.id),
  );

  return (
    <div className="flex flex-col gap-1.5">
      <span id={labelId} className="font-bold">
        {label}
      </span>
      <div className="relative" ref={ref}>
        <button
          id={buttonId}
          type="button"
          className={`field flex items-center justify-between gap-2 text-left ${error ? "bg-coral/30" : ""}`}
          aria-expanded={isOpen}
          aria-labelledby={`${labelId} ${buttonId}`}
          onClick={() => setIsOpen(!isOpen)}
        >
          {value ? (
            <span className="flex min-w-0 items-center gap-2">
              <CategoryIcon id={value.id} />
              <span className="truncate">{value.name}</span>
            </span>
          ) : (
            "Choose one"
          )}
          <FaChevronDown size={12} aria-hidden="true" className="shrink-0" />
        </button>

        {isOpen && (
          <ul className="panel absolute inset-x-0 top-full z-20 mt-1 max-h-72 overflow-y-auto">
            {options.map((category) => (
              <li key={category.id}>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-left hover:bg-sun focus-visible:-outline-offset-4"
                  onClick={() => {
                    onChange(category);
                    setIsOpen(false);
                  }}
                >
                  <CategoryIcon id={category.id} />
                  {category.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <FieldError>{error}</FieldError>
    </div>
  );
};

export default CategorySelector;
