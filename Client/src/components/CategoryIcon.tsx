import { getCategoryStyle } from "@/utils/categoryIcons";

const CategoryIcon = ({ id }: { id: string }) => {
  const { icon: Icon, background } = getCategoryStyle(id);

  return (
    <span
      className={`flex size-9 shrink-0 items-center justify-center rounded-full border-2 ${background}`}
    >
      <Icon size={15} aria-hidden="true" />
    </span>
  );
};

export default CategoryIcon;
