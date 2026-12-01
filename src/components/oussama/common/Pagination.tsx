type Props = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems: number;
  showingCount: number;
};

export default function Pagination({
  page,
  totalPages,
  onPageChange,
  totalItems,
  showingCount,
}: Props) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
      <p className="text-xs font-semibold text-gray-500">
        Showing <span className="text-gray-800">{showingCount}</span> of{' '}
        <span className="text-gray-800">{totalItems}</span> items
      </p>

      {totalPages > 1 && (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg text-gray-600 hover:border-primary disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>

          {pages.map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => onPageChange(num)}
              className={`w-8 h-8 text-xs rounded-lg cursor-pointer ${
                page === num
                  ? 'font-bold bg-primary text-white'
                  : 'font-semibold bg-white border border-gray-200 text-gray-700 hover:border-primary'
              }`}
            >
              {num}
            </button>
          ))}

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg text-gray-600 hover:border-primary disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
