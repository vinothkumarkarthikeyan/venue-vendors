/*
 * Jest setup file that runs before every test suite.
 * Provides a polyfill for structuredClone which Chakra UI v3 requires
 * but is not available in CRA 5's Node test environment.
 */
import '@testing-library/jest-dom';

// Chakra UI v3 calls structuredClone internally. The JSON round-trip
// fallback handles most plain objects and arrays; for undefined/null
// inputs we simply return the value back unchanged.
if (typeof globalThis.structuredClone === 'undefined') {
  (globalThis as any).structuredClone = <T>(val: T): T => {
    if (val === undefined || val === null) return val;
    try {
      return JSON.parse(JSON.stringify(val));
    } catch {
      return val;
    }
  };
}
