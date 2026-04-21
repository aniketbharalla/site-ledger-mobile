import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Colors } from '../theme/colors';
import { DateRange } from '../types';

const RANGES: DateRange[] = ['7D', '30D', 'QTD', 'YTD', 'All'];

interface Props {
  selected: DateRange;
  onSelect: (range: DateRange) => void;
}

export default function DateRangeFilter({ selected, onSelect }: Props) {
  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {RANGES.map((r) => {
          const active = r === selected;
          return (
            <TouchableOpacity
              key={r}
              style={[styles.pill, active && styles.pillActive]}
              onPress={() => onSelect(r)}
              activeOpacity={0.7}
            >
              <Text style={[styles.pillText, active && styles.pillTextActive]}>{r}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: 8,
  },
  row: {
    paddingHorizontal: 16,
    gap: 8,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.LINE_2,
    backgroundColor: Colors.BG_ELEVATED,
  },
  pillActive: {
    backgroundColor: Colors.CYAN,
    borderColor: Colors.CYAN,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.INK_2,
  },
  pillTextActive: {
    color: Colors.BG_DEEP,
  },
});
