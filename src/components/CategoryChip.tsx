import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';
import { ExpenseCategory } from '../types';

interface Props {
  category: ExpenseCategory | string;
  size?: 'sm' | 'md';
}

const CATEGORY_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  material: { label: 'Material', color: Colors.PINK, bg: 'rgba(255,0,128,0.15)' },
  labor: { label: 'Labor', color: Colors.BLUE, bg: 'rgba(0,117,255,0.15)' },
  misc: { label: 'Misc', color: Colors.AMBER, bg: 'rgba(255,181,71,0.15)' },
};

export default function CategoryChip({ category, size = 'sm' }: Props) {
  const config = CATEGORY_CONFIG[category] ?? {
    label: category,
    color: Colors.INK_2,
    bg: Colors.BG_ELEVATED,
  };

  return (
    <View style={[styles.chip, { backgroundColor: config.bg }, size === 'md' && styles.chipMd]}>
      <Text style={[styles.label, { color: config.color }, size === 'md' && styles.labelMd]}>
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  chipMd: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  labelMd: {
    fontSize: 13,
  },
});
