import type { CategoryPillsProps } from '../../../types/zahid';

function CategoryPills({ categories, selectedCategory, onSelect }: CategoryPillsProps) {
  return (
    <div className="my-6 flex flex-wrap items-center gap-3">
      {categories.map((category) => (
        <button
          key={category}
          type="button"
          aria-pressed={selectedCategory === category}
          onClick={() => onSelect(category)}
          className={`rounded-full border-2 bg-white px-4 py-2 text-sm font-semibold hover:text-primary ${
            selectedCategory === category
              ? 'border-primary text-primary'
              : 'border-gray-200'
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  );
}

export default CategoryPills;
