import { useState } from 'react';
import { Venue } from '../types';

export function useVenueFilter(venues: Venue[]) {
  const [search, setSearch] = useState('');
  const [capacityMin, setCapacityMin] = useState(0);
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);
  const filtered = venues.filter((v) => {
    const matchesSearch = v.name.toLowerCase().includes(search.toLowerCase());
    const matchesCapacity = v.capacity >= capacityMin;
    const matchesKeywords = selectedKeywords.length === 0 || selectedKeywords.every((k) => v.keywords.includes(k));
    return matchesSearch && matchesCapacity && matchesKeywords;
  });
  return { filtered, search, setSearch, capacityMin, setCapacityMin, selectedKeywords, setSelectedKeywords };
}
