import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { fetchPayments } from '../api';
import { Colors } from '../theme/colors';
import { Payment } from '../types';
import PaymentRow from '../components/PaymentRow';
import { fmtINR } from '../utils/format';

export default function PaymentsScreen() {
  const [refreshing, setRefreshing] = useState(false);

  const { data: payments = [], isLoading, refetch } = useQuery({
    queryKey: ['payments'],
    queryFn: () => fetchPayments(),
    retry: 1,
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const totalReceived = payments.reduce((s, p) => s + p.amount, 0);

  const renderItem = ({ item }: { item: Payment }) => <PaymentRow payment={item} />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Client Payments</Text>
          <Text style={styles.subtitle}>{payments.length} transactions</Text>
        </View>
        <View style={styles.totalBadge}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalAmount}>{fmtINR(totalReceived)}</Text>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={Colors.CYAN} size="large" />
          <Text style={styles.loadingText}>Loading payments...</Text>
        </View>
      ) : payments.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyIcon}>💳</Text>
          <Text style={styles.emptyTitle}>No Payments Found</Text>
          <Text style={styles.emptySubtitle}>Client payments will appear here</Text>
        </View>
      ) : (
        <FlatList
          data={payments}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.CYAN} />
          }
          contentContainerStyle={styles.listContent}
          ListFooterComponent={() => (
            <View style={styles.footer}>
              <Text style={styles.footerText}>{payments.length} payments received</Text>
              <Text style={styles.footerAmount}>{fmtINR(totalReceived)}</Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.BG_DEEP,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.LINE,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.INK,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.INK_3,
    marginTop: 2,
  },
  totalBadge: {
    backgroundColor: 'rgba(1,181,116,0.12)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'flex-end',
    borderWidth: 1,
    borderColor: 'rgba(1,181,116,0.25)',
  },
  totalLabel: {
    fontSize: 11,
    color: Colors.INK_3,
    fontWeight: '600',
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.GREEN,
    fontVariant: ['tabular-nums'],
  },
  listContent: {
    paddingBottom: 24,
  },
  loadingBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    color: Colors.INK_3,
    fontSize: 14,
  },
  emptyBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.INK_2,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.INK_3,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: Colors.BG_CARD,
    borderTopWidth: 1,
    borderTopColor: Colors.LINE,
    marginTop: 8,
  },
  footerText: {
    fontSize: 13,
    color: Colors.INK_3,
  },
  footerAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.GREEN,
    fontVariant: ['tabular-nums'],
  },
});
