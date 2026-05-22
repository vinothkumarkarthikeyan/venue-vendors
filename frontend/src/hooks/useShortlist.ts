import { useState } from 'react';
import { getShortlist, setShortlist } from '../utils/localStorage';

export function useShortlist(hirerId: string) {
  const [ids, setIds] = useState<string[]>(() => getShortlist(hirerId));

  function persist(next: string[]) {
    setIds(next);
    setShortlist(hirerId, next);
  }

  function toggle(venueId: string) {
    persist(
      ids.includes(venueId)
        ? ids.filter(id => id !== venueId)
        : [...ids, venueId]
    );
  }

  function moveUp(index: number) {
    const next = [...ids];
    [next[index - 1], next[index]] = [next[index], next[index - 1]];
    persist(next);
  }

  function moveDown(index: number) {
    const next = [...ids];
    [next[index], next[index + 1]] = [next[index + 1], next[index]];
    persist(next);
  }

  function remove(venueId: string) {
    persist(ids.filter(id => id !== venueId));
  }

  function preferenceOf(venueId: string): number {
    const i = ids.indexOf(venueId);
    return i === -1 ? ids.length + 1 : i + 1;
  }

  return { ids, toggle, moveUp, moveDown, remove, preferenceOf };
}
