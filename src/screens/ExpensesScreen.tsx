import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { fetchExpenses, fetchSites } from '../api';
import { Colors } from '../theme/colors';
import { Expense, ExpenseCategory } from '../types';
import ExpenseRow from '../components/ExpenseRow';
import AddExpenseModal from '../components/AddExpenseModal';
import { fmtINRFull } from '../utils/format';

type FilterCategory = 'all' | ExpenseCategory;

const FILTERS: { key: FilterCategory; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'material', label: 'Material' },
  { key: 'labor', label: 'Labor' },
  { key: 'misc', label: 'Misc' },
];

export default function ExpensesScreen() {
  const [filter, setFilter] = useState<FilterCategory>('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const { data: expenses = [], isLoading, refetch } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => fetchExpenses(),
    retry: 1,
  });

  const { data: sites = [] } = useQuery({
    queryKey: ['sites'],
    queryFn: fetchSites,
    retry: 1,
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const filtered = filter === 'all' ? expenses : expenses.filter((e) => e.category === filter);

  const totalAmount = filtered.reduce((s, e) => s + e.amount, 0);

  const renderItem = ({ item }: { item: Expense }) => <ExpenseRow expense={item} />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Expense Ledger</Text>
          <Text style={styles.subtitle}>{expenses.length} records</Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterRow}
      >
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterPill, active && styles.filterPillActive]}
              onPress={() => setFilter(f.key)}
              activeOpacity={0.7}
            >
              <Text style={[styles.filterPillText, active && styles.filterPillTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {isLoading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={Colors.CYAN} size="large" />
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyIcon}>🧾</Text>
          <Text style={styles.emptyTitle}>No Expenses</Text>
          <Text style={styles.emptySubtitle}>Tap "+ Add" to log an expense</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          style={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.CYAN} />
          }
          ListFooterComponent={() => (
            <View style={styles.footer}>
              <Text style={styles.footerText}>
                {filtered.length} {filter !== 'all' ? filter : ''} expenses
              </Text>
              <Text style={styles.footerAmount}>{fmtINRFull(totalAmount)}</Text>
            </View>
          )}
        />
      )}

      <AddExpenseModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        sites={sites}
      />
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
  addBtn: {
    backgroundColor: Colors.CYAN,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
  },
  addBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.BG_DEEP,
  },
  filterScroll: {
    maxHeight: 50,
    borderBottomWidth: 1,
    borderBottomColor: Colors.LINE,
  },
  filterRow: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
    alignItems: 'center',
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.LINE_2,
    backgroundColor: Colors.BG_ELEVATED,
  },
  filterPillActive: {
    backgroundColor: Colors.CYAN,
    borderColor: Colors.CYAN,
  },
  filterPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.INK_3,
  },
  filterPillTextActive: {
    color: Colors.BG_DEEP,
  },
  list: {
    flex: 1,
  },
  loadingBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  },
  footerText: {
    fontSize: 13,
    color: Colors.INK_3,
    textTransform: 'capitalize',
  },
  footerAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.PINK,
    fontVariant: ['tabular-nums'],
  },
});
