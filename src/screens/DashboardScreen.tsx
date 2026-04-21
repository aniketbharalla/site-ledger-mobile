import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { fetchSites, fetchStats, fetchPayments } from '../api';
import { Colors, Gradients } from '../theme/colors';
import { DateRange } from '../types';
import KPICard from '../components/KPICard';
import DonutChart from '../components/DonutChart';
import SiteSwitcher from '../components/SiteSwitcher';
import DateRangeFilter from '../components/DateRangeFilter';
import PaymentRow from '../components/PaymentRow';
import { fmtINR } from '../utils/format';

const { width } = Dimensions.get('window');

type DonutView = 'pnl' | 'category';

const MOCK_STATS = {
  totalInvestment: 12500000,
  totalExpenses: 8750000,
  clientReceipts: 10200000,
  netProfit: 1450000,
  investmentDelta: 5.2,
  expensesDelta: -3.1,
  receiptsDelta: 8.4,
  profitDelta: 12.7,
  expensesByCategory: { material: 4500000, labor: 2800000, misc: 1450000 },
  recentPayments: [],
};

export default function DashboardScreen() {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState<DateRange>('30D');
  const [donutView, setDonutView] = useState<DonutView>('pnl');
  const [refreshing, setRefreshing] = useState(false);

  const { data: sites = [], refetch: refetchSites } = useQuery({
    queryKey: ['sites'],
    queryFn: fetchSites,
    retry: 1,
  });

  const effectiveIds = selectedIds.length === 0 ? sites.map((s) => s._id) : selectedIds;

  const { data: stats = MOCK_STATS, isLoading: statsLoading, refetch: refetchStats } = useQuery({
    queryKey: ['stats', effectiveIds.join(',')],
    queryFn: () => fetchStats(effectiveIds),
    enabled: sites.length > 0,
    retry: 1,
    placeholderData: MOCK_STATS,
  });

  const { data: allPayments = [], refetch: refetchPayments } = useQuery({
    queryKey: ['payments', effectiveIds.join(',')],
    queryFn: () => effectiveIds.length > 0 ? Promise.all(effectiveIds.map((id) => fetchPayments(id))).then((arr) => arr.flat()) : fetchPayments(),
    enabled: true,
    retry: 1,
  });

  const recentPayments = (stats?.recentPayments?.length ? stats.recentPayments : allPayments).slice(0, 5);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchSites(), refetchStats(), refetchPayments()]);
    setRefreshing(false);
  }, [refetchSites, refetchStats, refetchPayments]);

  const pnlSegments = [
    { label: 'Investment', value: stats.totalInvestment, color: Colors.BLUE },
    { label: 'Expenses', value: stats.totalExpenses, color: Colors.PINK },
    { label: 'Profit', value: Math.max(stats.netProfit, 0), color: Colors.GREEN },
  ];

  const categorySegments = [
    { label: 'Material', value: stats.expensesByCategory?.material ?? 0, color: Colors.PINK },
    { label: 'Labor', value: stats.expensesByCategory?.labor ?? 0, color: Colors.BLUE },
    { label: 'Misc', value: stats.expensesByCategory?.misc ?? 0, color: Colors.AMBER },
  ];

  const totalExpenses = stats.totalExpenses;
  const catTotal = (stats.expensesByCategory?.material ?? 0) + (stats.expensesByCategory?.labor ?? 0) + (stats.expensesByCategory?.misc ?? 0);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.topLeft}>
          <Text style={styles.appName}>SITELEDGER</Text>
          {sites.length > 0 && (
            <SiteSwitcher
              sites={sites}
              selectedIds={selectedIds}
              onChangeSelected={setSelectedIds}
            />
          )}
        </View>
        <TouchableOpacity style={styles.bellBtn}>
          <Text style={styles.bellIcon}>🔔</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.CYAN} />}
      >
        {/* Date Range */}
        <DateRangeFilter selected={dateRange} onSelect={setDateRange} />

        {/* KPI Grid */}
        <View style={styles.kpiGrid}>
          <View style={styles.kpiRow}>
            <KPICard
              label="Total Investment"
              value={stats.totalInvestment}
              delta={stats.investmentDelta}
              icon="💰"
              gradientColors={Gradients.primary}
            />
            <KPICard
              label="Total Expenses"
              value={stats.totalExpenses}
              delta={stats.expensesDelta}
              icon="📋"
              gradientColors={Gradients.pink}
            />
          </View>
          <View style={styles.kpiRow}>
            <KPICard
              label="Client Receipts"
              value={stats.clientReceipts}
              delta={stats.receiptsDelta}
              icon="✅"
              gradientColors={Gradients.green}
            />
            <KPICard
              label="Net Profit"
              value={stats.netProfit}
              delta={stats.profitDelta}
              icon="📈"
              gradientColors={Gradients.amber}
            />
          </View>
        </View>

        {/* Donut Chart Section */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>P&L Overview</Text>
            <View style={styles.toggleRow}>
              {(['pnl', 'category'] as DonutView[]).map((v) => (
                <TouchableOpacity
                  key={v}
                  style={[styles.toggleBtn, donutView === v && styles.toggleBtnActive]}
                  onPress={() => setDonutView(v)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.toggleBtnText, donutView === v && styles.toggleBtnTextActive]}>
                    {v === 'pnl' ? 'P&L' : 'Category'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          {statsLoading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator color={Colors.CYAN} />
            </View>
          ) : (
            <DonutChart
              segments={donutView === 'pnl' ? pnlSegments : categorySegments}
              centerLabel={donutView === 'pnl' ? 'Total' : 'Expenses'}
            />
          )}
        </View>

        {/* Expense Summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Expense Breakdown</Text>
          <View style={{ marginTop: 14 }}>
            {[
              { key: 'material', label: 'Material', color: Colors.PINK, value: stats.expensesByCategory?.material ?? 0 },
              { key: 'labor', label: 'Labor', color: Colors.BLUE, value: stats.expensesByCategory?.labor ?? 0 },
              { key: 'misc', label: 'Misc', color: Colors.AMBER, value: stats.expensesByCategory?.misc ?? 0 },
            ].map((cat) => {
              const pct = catTotal > 0 ? (cat.value / catTotal) * 100 : 0;
              return (
                <View key={cat.key} style={styles.expCatRow}>
                  <View style={styles.expCatLabelRow}>
                    <View style={[styles.expCatDot, { backgroundColor: cat.color }]} />
                    <Text style={styles.expCatLabel}>{cat.label}</Text>
                    <Text style={styles.expCatPct}>{pct.toFixed(1)}%</Text>
                    <Text style={styles.expCatVal}>{fmtINR(cat.value)}</Text>
                  </View>
                  <View style={styles.expBarBg}>
                    <View style={[styles.expBarFill, { width: `${pct}%` as any, backgroundColor: cat.color }]} />
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Recent Payments */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Recent Payments</Text>
          {recentPayments.length === 0 ? (
            <Text style={styles.emptyText}>No payments found</Text>
          ) : (
            recentPayments.map((payment, idx) => (
              <PaymentRow key={payment._id ?? idx} payment={payment} />
            ))
          )}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.BG_DEEP,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.LINE,
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  appName: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.CYAN,
    letterSpacing: 1.5,
  },
  bellBtn: {
    padding: 6,
  },
  bellIcon: {
    fontSize: 20,
  },
  scroll: {
    flex: 1,
  },
  kpiGrid: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 0,
  },
  card: {
    backgroundColor: Colors.BG_CARD,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.LINE,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.INK,
    marginBottom: 4,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: Colors.BG_ELEVATED,
    borderRadius: 8,
    padding: 3,
    gap: 2,
  },
  toggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
  },
  toggleBtnActive: {
    backgroundColor: Colors.CYAN,
  },
  toggleBtnText: {
    fontSize: 12,
    color: Colors.INK_3,
    fontWeight: '600',
  },
  toggleBtnTextActive: {
    color: Colors.BG_DEEP,
  },
  loadingBox: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  expCatRow: {
    marginBottom: 12,
  },
  expCatLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  expCatDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  expCatLabel: {
    fontSize: 13,
    color: Colors.INK_2,
    flex: 1,
    fontWeight: '500',
  },
  expCatPct: {
    fontSize: 12,
    color: Colors.INK_3,
    marginRight: 8,
    fontVariant: ['tabular-nums'],
  },
  expCatVal: {
    fontSize: 13,
    color: Colors.INK,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  expBarBg: {
    height: 6,
    backgroundColor: Colors.BG_ELEVATED,
    borderRadius: 3,
    overflow: 'hidden',
  },
  expBarFill: {
    height: '100%',
    borderRadius: 3,
    minWidth: 4,
  },
  emptyText: {
    color: Colors.INK_3,
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 20,
  },
});
