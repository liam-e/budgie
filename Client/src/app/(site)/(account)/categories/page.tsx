"use client";

import CategoryIcon from "@/components/CategoryIcon";
import { useCategories } from "@/queries";

const CategoriesPage = () => {
  const { categories } = useCategories();

  const groups = categories
    .filter((c) => categories.some((other) => other.parentId === c.id))
    .map((parent) => ({
      ...parent,
      children: categories.filter((c) => c.parentId === parent.id),
    }));

  return (
    <>
      <h1 className="mb-8 text-3xl sm:text-4xl">Categories</h1>
      <div className="gap-8 sm:columns-2 lg:columns-3">
        {groups.map(({ id, name, children }) => (
          <section key={id} className="panel mb-8 break-inside-avoid">
            <h2 className="flex items-center gap-3 border-b-3 p-4 text-lg">
              <CategoryIcon id={id} /> {name}
            </h2>
            <ul className="p-4">
              {children.map((category) => (
                <li key={category.id} className="flex items-center gap-3 py-1">
                  <CategoryIcon id={category.id} />
                  <span>
                    {category.name}
                    {category.transactionTypeId === "credit" && " (income)"}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
};

export default CategoriesPage;
