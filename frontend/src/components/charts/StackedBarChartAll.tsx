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
  Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';

const COLORS = ['#007AFF', '#34C759', '#FF9F0A', '#FF3B30', '#5AC8FA', '#5856D6', '#AF52DE'];

interface Props {
  data: Record<string, any>[];
  venueNames: string[];
}

export function StackedBarChartAll({ data, venueNames }: Props) {
  if (data.length === 0)
    return <Text color="gray.400" textAlign="center" py={8}>No accepted bookings yet.</Text>;

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" />
        <XAxis dataKey="hirerName" tick={{ fontSize: 12 }} />
        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
        <Tooltip />
        <Legend />
        {venueNames.map((venueName, i) => (
          <Bar key={venueName} dataKey={venueName} stackId="a"
            fill={COLORS[i % COLORS.length]} radius={i === venueNames.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
