import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';
import { Expense } from '../types';
import { fmtINRFull, fmtDate } from '../utils/format';
import CategoryChip from './CategoryChip';

interface Props {
  expense: Expense;
}

export default function ExpenseRow({ expense }: Props) {
  const isPaid = expense.status === 'paid';

  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <Text style={styles.item} numberOfLines={1}>{expense.item}</Text>
        <Text style={styles.vendor} numberOfLines={1}>{expense.vendor}</Text>
        <View style={styles.tagRow}>
          <CategoryChip category={expense.category} />
          <View style={[styles.statusChip, isPaid ? styles.paidChip : styles.pendingChip]}>
            <Text style={[styles.statusText, { color: isPaid ? Colors.GREEN : Colors.AMBER }]}>
              {isPaid ? 'Paid' : 'Pending'}
            </Text>
          </View>
          <Text style={styles.date}>{fmtDate(expense.date)}</Text>
        </View>
      </View>
      <Text style={[styles.amount, { color: Colors.PINK }]}>
        {fmtINRFull(expense.amount)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.LINE,
  },
  left: {
    flex: 1,
    marginRight: 12,
  },
  item: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.INK,
    marginBottom: 3,
  },
  vendor: {
    fontSize: 12,
    color: Colors.INK_3,
    marginBottom: 6,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  statusChip: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
  },
  paidChip: {
    backgroundColor: 'rgba(1,181,116,0.15)',
  },
  pendingChip: {
    backgroundColor: 'rgba(255,181,71,0.15)',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  date: {
    fontSize: 11,
    color: Colors.INK_3,
  },
  amount: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
});
