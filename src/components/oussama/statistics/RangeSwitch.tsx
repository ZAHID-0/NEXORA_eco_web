import type { StatsRange } from '../../../services/oussama/types';
import SegmentedControl from '../common/SegmentedControl';

type Props = {
  value: StatsRange;
  onChange: (range: StatsRange) => void;
};

const RANGE_OPTIONS = [
  { value: '7d', label: '7d' },
  { value: '30d', label: '30d' },
  { value: '90d', label: '90d' },
  { value: '12m', label: '12m' },
];

export default function RangeSwitch({ value, onChange }: Props) {
  return (
    <SegmentedControl
      options={RANGE_OPTIONS}
      value={value}
      onChange={(next) => onChange(next as StatsRange)}
    />
  );
}
