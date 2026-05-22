import { Flex, Text } from '@chakra-ui/react';
import type { UserRole } from '../../types';

interface RoleSelectorProps {
  value: UserRole;
  onChange: (role: UserRole) => void;
}

export function RoleSelector({ value, onChange }: RoleSelectorProps) {
  const option = (role: UserRole, label: string, sub: string) => {
    const selected = value === role;
    return (
      <button
        type="button"
        onClick={() => onChange(role)}
        aria-pressed={selected}
        style={{
          flex: 1,
          padding: '12px 16px',
          borderRadius: '8px',
          border: `2px solid ${selected ? 'var(--chakra-colors-brand-500, #2B6CB0)' : '#E2E8F0'}`,
          background: selected ? 'var(--chakra-colors-brand-50, #e8f0fb)' : 'white',
          textAlign: 'left',
          cursor: 'pointer',
          transition: 'border-color 0.15s, background 0.15s',
        }}
      >
        <Text fontSize="sm" fontWeight="semibold" color={selected ? 'brand.700' : 'gray.700'}>
          {label}
        </Text>
        <Text fontSize="xs" color="gray.500" mt={0.5}>
          {sub}
        </Text>
      </button>
    );
  };

  return (
    <Flex gap={3}>
      {option('hirer', 'Hirer', 'I want to book venues')}
      {option('vendor', 'Vendor', 'I manage venues')}
    </Flex>
  );
}
