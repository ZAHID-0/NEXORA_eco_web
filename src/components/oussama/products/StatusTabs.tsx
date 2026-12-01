import SegmentedControl from '../common/SegmentedControl';

type Props = {
  value: string;
  onChange: (value: string) => void;
  counts: {
    all: number;
    active: number;
    draft: number;
    lowStock: number;
    outOfStock: number;
  };
};

export default function StatusTabs({ value, onChange, counts }: Props) {
  const options = [
    { value: 'all', label: 'All', badge: counts.all },
    { value: 'active', label: 'Active', badge: counts.active },
    { value: 'draft', label: 'Draft', badge: counts.draft },
    { value: 'low_stock', label: 'Low stock', badge: counts.lowStock },
    { value: 'out_of_stock', label: 'Out of stock', badge: counts.outOfStock },
  ];

  return <SegmentedControl options={options} value={value} onChange={onChange} />;
}
