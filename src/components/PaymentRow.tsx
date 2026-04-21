import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';
import { Payment } from '../types';
import { fmtINRFull, fmtDate } from '../utils/format';

interface Props {
  payment: Payment;
}

export default function PaymentRow({ payment }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.iconWrapper}>
        <Text style={styles.icon}>💳</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.client} numberOfLines={1}>{payment.clientName}</Text>
        <Text style={styles.milestone} numberOfLines={1}>{payment.milestone}</Text>
        <Text style={styles.date}>{fmtDate(payment.date)}</Text>
      </View>
      <Text style={styles.amount}>{fmtINRFull(payment.amount)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.LINE,
  },
  iconWrapper: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(1,181,116,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 18,
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  client: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.INK,
    marginBottom: 2,
  },
  milestone: {
    fontSize: 12,
    color: Colors.INK_3,
    marginBottom: 2,
  },
  date: {
    fontSize: 11,
    color: Colors.INK_3,
  },
  amount: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.GREEN,
    fontVariant: ['tabular-nums'],
  },
});
