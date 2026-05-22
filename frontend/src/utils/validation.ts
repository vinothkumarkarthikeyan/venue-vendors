// ---------------------------------------------------------------------------
// Email validation
// ---------------------------------------------------------------------------

export function isValidEmail(email: string): boolean {
  // Standard simplified RFC 5322 pattern
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// ---------------------------------------------------------------------------
// Strong password validation
// Rules: min 8 chars, uppercase, lowercase, digit, special character
// ---------------------------------------------------------------------------

export interface PasswordValidation {
  valid: boolean;
  errors: string[];
}

export function validatePassword(password: string): PasswordValidation {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('At least 8 characters');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('At least one uppercase letter');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('At least one lowercase letter');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('At least one number');
  }
  if (!/[!@#$%^&*()\-_=+[\]{};':"\\|,.<>/?`~]/.test(password)) {
    errors.push('At least one special character');
  }

  return { valid: errors.length === 0, errors };
}

// ---------------------------------------------------------------------------
// Common Form Validations
// ---------------------------------------------------------------------------

export function validateName(v: string): string {
  if (!v.trim()) return 'Name is required';
  if (v.trim().length < 2) return 'Name must be at least 2 characters';
  return '';
}

export function validatePhone(v: string): string {
  if (!v.trim()) return 'Phone number is required';
  // Allow spaces, +, -, and ()
  if (!/^[\d\s+\-()]{6,20}$/.test(v.trim())) return 'Please enter a valid phone number';
  return '';
}
