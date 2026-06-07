/*
 * ARCHITECTURAL NOTE — Container/Presenter Pattern (PG DI requirement):
 * This is a pure presentational component. It receives prepared data via props
 * and renders a Recharts chart. It has NO data-fetching, NO useEffect, NO API calls,
 * and NO business logic. All data transformation and API calls live in VendorAnalyticsPage.tsx.
 * This isolates visual representation from structural and functional logic, making each
 * chart independently testable and reusable with any data source without modification.
 */
import { Text } from '@chakra-ui/react';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = ['#007AFF', '#34C759', '#FF9F0A', '#FF3B30', '#5AC8FA', '#5856D6', '#AF52DE'];

interface DataItem { hirerName: string; bookingCount: number; }
interface Props    { data: DataItem[]; }

export function PieChartHirerActivity({ data }: Props) {
  if (data.length === 0)
    return <Text color="gray.400" textAlign="center" py={8}>No accepted bookings yet.</Text>;

  const sorted = [...data].sort((a, b) => b.bookingCount - a.bookingCount);
  const maxCount = sorted[0]?.bookingCount ?? 0;
  const minCount = sorted[sorted.length - 1]?.bookingCount ?? 0;

  const renderLabel = ({ name, value, cx, cy, midAngle, innerRadius, outerRadius }: any) => {
    const RADIAN = Math.PI / 180;
    const r = innerRadius + (outerRadius - innerRadius) * 1.35;
    const x = cx + r * Math.cos(-midAngle * RADIAN);
    const y = cy + r * Math.sin(-midAngle * RADIAN);
    return (
      <text x={x} y={y} fill="#555" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={11}>
        {name} ({value})
      </text>
    );
  };

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie data={sorted} dataKey="bookingCount" nameKey="hirerName"
          cx="50%" cy="50%" outerRadius={100} labelLine={false} label={renderLabel}>
          {sorted.map((entry, i) => {
            const isMax = entry.bookingCount === maxCount;
            const isMin = entry.bookingCount === minCount && entry.bookingCount !== maxCount;
            return (
              <Cell key={entry.hirerName}
                fill={COLORS[i % COLORS.length]}
                opacity={isMax ? 1 : isMin ? 0.55 : 0.8}
                stroke={isMax ? '#004999' : isMin ? '#999' : 'none'}
                strokeWidth={isMax ? 2 : 0} />
            );
          })}
        </Pie>
        <Tooltip formatter={(v) => [`${v} bookings`]} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
