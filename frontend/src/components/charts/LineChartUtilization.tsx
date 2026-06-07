/*
 * ARCHITECTURAL NOTE — Container/Presenter Pattern (PG DI requirement):
 * This is a pure presentational component. It receives prepared data via props
 * and renders a Recharts chart. It has NO data-fetching, NO useEffect, NO API calls,
 * and NO business logic. All data transformation and API calls live in VendorAnalyticsPage.tsx.
 * This isolates visual representation from structural and functional logic, making each
 * chart independently testable and reusable with any data source without modification.
 */
import { Text } from '@chakra-ui/react';
import {
  CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';

export type RangeOption = 'week' | 'month' | 'lastMonth' | 'all';

interface DataPoint { date: string; count: number; }
interface Props     { data: DataPoint[]; range: RangeOption; }

function formatTick(dateStr: string, range: RangeOption): string {
  const d = new Date(dateStr);
  if (range === 'all') return d.toLocaleDateString('en-AU', { month: 'short', year: 'numeric' });
  return d.toLocaleDateString('en-AU', { day: '2-digit', month: 'short' });
}

export function LineChartUtilization({ data, range }: Props) {
  if (data.length === 0)
    return <Text color="gray.400" textAlign="center" py={8}>No bookings in this time range.</Text>;

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" />
        <XAxis dataKey="date" tickFormatter={(v) => formatTick(v, range)} tick={{ fontSize: 11 }} />
        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
        <Tooltip labelFormatter={(v) => formatTick(v as string, range)} />
        <Legend />
        <Line type="monotone" dataKey="count" name="Bookings"
          stroke="#007AFF" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} animationDuration={800} />
      </LineChart>
    </ResponsiveContainer>
  );
}
