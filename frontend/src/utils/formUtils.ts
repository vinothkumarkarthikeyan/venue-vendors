import { FieldState } from '../types';

export const empty = (): FieldState => ({ value: '', error: '', touched: false });

export function touch(f: FieldState, error: string): FieldState {
  return { ...f, touched: true, error };
}
