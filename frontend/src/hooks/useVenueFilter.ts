import { useMemo, useState } from 'react';
import { Venue } from '../types';

export function useVenueFilter(venues: Venue[]) {
  const [search, setSearch] = useState('');
  const [minCapacity, setMinCapacity] = useState('');
  const [tags, setTags] = useState<string[]>([]);

  const allTags = Array.from(new Set(venues.flatMap(v => v.suitability))).sort();

  const filtered = useMemo(
    () =>
      venues.filter(v => {
        const textOk =
          !search.trim() ||
          v.name.toLowerCase().includes(search.toLowerCase()) ||
          v.location.toLowerCase().includes(search.toLowerCase());
        const capOk = !minCapacity || v.capacity >= parseInt(minCapacity, 10);
        const tagOk = tags.length === 0 || tags.every(t => v.suitability.includes(t));
        return textOk && capOk && tagOk;
      }),
    [venues, search, minCapacity, tags]
  );

  function toggleTag(tag: string) {
    setTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  }

  return { search, setSearch, minCapacity, setMinCapacity, tags, toggleTag, allTags, filtered };
}
