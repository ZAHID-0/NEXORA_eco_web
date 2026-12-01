import type { ReactNode } from 'react';

type Props = {
  headers: string[];
  children: ReactNode;
  isEmpty?: boolean;
  emptyText?: string;
};

export default function Table({
  headers,
  children,
  isEmpty = false,
  emptyText = 'No data available.',
}: Props) {
  if (isEmpty) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
        <p className="text-sm font-semibold text-gray-500">{emptyText}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              {headers.map((title) => (
                <th
                  key={title}
                  className="px-4 py-3 text-xs font-bold uppercase text-gray-500"
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
            {children}
          </tbody>
        </table>
      </div>
    </div>
  );
}
