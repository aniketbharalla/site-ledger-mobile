import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useQuery } from '@tanstack/react-query';
import { fetchSites, fetchExpenses, fetchPayments, fetchInvestors } from '../api';
import { Colors, Gradients } from '../theme/colors';
import { fmtINR, fmtPercent } from '../utils/format';

const { width } = Dimensions.get('window');
const BAR_MAX_WIDTH = width - 120;

export default function ReportsScreen() {
  const { data: sites = [], isLoading: sitesLoading } = useQuery({
    queryKey: ['sites'],
    queryFn: fetchSites,
    retry: 1,
  });

  const { data: allExpenses = [] } = useQuery({
    queryKey: ['expenses', 'all'],
    queryFn: () => fetchExpenses(),
    retry: 1,
  });

  const { data: allPayments = [] } = useQuery({
    queryKey: ['payments', 'all'],
    queryFn: () => fetchPayments(),
    retry: 1,
  });

  const { data: allInvestors = [] } = useQuery({
    queryKey: ['investors', 'all'],
    queryFn: () => fetchInvestors(),
    retry: 1,
  });

  if (sitesLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.loadingBox}>
          <ActivityIndicator color={Colors.CYAN} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  // Compute per-site data
  const siteData = sites.map((site) => {
    const expenses = allExpenses.filter((e) => e.siteId === site._id);
    const payments = allPayments.filter((p) => p.siteId === site._id);
    const investors = allInvestors.filter((i) => i.siteId === site._id);

    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const totalReceipts = payments.reduce((s, p) => s + p.amount, 0);
    const totalInvestment = investors.reduce((s, i) => s + i.amount, 0) || site.budget;

    return {
      site,
      totalExpenses,
      totalReceipts,
      totalInvestment,
      profit: totalReceipts - totalExpenses,
    };
  });

  // Aggregate stats
  const grandInvestment = siteData.reduce((s, d) => s + d.totalInvestment, 0);
  const grandExpenses = siteData.reduce((s, d) => s + d.totalExpenses, 0);
  const grandReceipts = siteData.reduce((s, d) => s + d.totalReceipts, 0);
  const grandProfit = grandReceipts - grandExpenses;

  const profitMargin = grandReceipts > 0 ? (grandProfit / grandReceipts) * 100 : 0;
  const avgCostPerSite = sites.length > 0 ? grandExpenses / sites.length : 0;

  // Largest expense category
  const matTotal = allExpenses.filter((e) => e.category === 'material').reduce((s, e) => s + e.amount, 0);
  const labTotal = allExpenses.filter((e) => e.category === 'labor').reduce((s, e) => s + e.amount, 0);
  const miscTotal = allExpenses.filter((e) => e.category === 'misc').reduce((s, e) => s + e.amount, 0);
  const maxCat = Math.max(matTotal, labTotal, miscTotal);
  const largestCat = maxCat === matTotal ? 'Material' : maxCat === labTotal ? 'Labor' : 'Misc';

  // Bar chart max
  const maxBarVal = Math.max(...siteData.map((d) => Math.max(d.totalInvestment, d.totalExpenses, d.totalReceipts)), 1);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Reports</Text>
        <Text style={styles.subtitle}>Financial Summary</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Stat Cards */}
        <View style={styles.statRow}>
          <StatCard
            label="Profit Margin"
            value={`${profitMargin.toFixed(1)}%`}
            gradientColors={Gradients.green}
            icon="📊"
          />
          <StatCard
            label="Avg Cost / Site"
            value={fmtINR(avgCostPerSite)}
            gradientColors={Gradients.primary}
            icon="🏗️"
          />
          <StatCard
            label="Largest Category"
            value={largestCat}
            gradientColors={Gradients.amber}
            icon="📦"
          />
        </View>

        {/* Grand total summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Portfolio Overview</Text>
          <View style={styles.overviewGrid}>
            <OverviewItem label="Total Investment" value={fmtINR(grandInvestment)} color={Colors.BLUE} />
            <OverviewItem label="Total Expenses" value={fmtINR(grandExpenses)} color={Colors.PINK} />
            <OverviewItem label="Total Receipts" value={fmtINR(grandReceipts)} color={Colors.GREEN} />
            <OverviewItem
              label="Net Profit"
              value={fmtINR(grandProfit)}
              color={grandProfit >= 0 ? Colors.GREEN : Colors.RED}
            />
          </View>
        </View>

        {/* Site Comparison */}
        {siteData.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Site Comparison</Text>
            <Text style={styles.cardSubtitle}>Investment vs Expenses vs Receipts</Text>

            {siteData.map((d, idx) => {
              const investPct = (d.totalInvestment / maxBarVal) * 100;
              const expPct = (d.totalExpenses / maxBarVal) * 100;
              const recPct = (d.totalReceipts / maxBarVal) * 100;

              return (
                <View key={d.site._id} style={styles.siteCompRow}>
                  <Text style={styles.siteCompName} numberOfLines={1}>{d.site.name}</Text>

                  <BarRow
                    label="Inv"
                    pct={investPct}
                    color={Colors.BLUE}
                    value={fmtINR(d.totalInvestment)}
                  />
                  <BarRow
                    label="Exp"
                    pct={expPct}
                    color={Colors.PINK}
                    value={fmtINR(d.totalExpenses)}
                  />
                  <BarRow
                    label="Rec"
                    pct={recPct}
                    color={Colors.GREEN}
                    value={fmtINR(d.totalReceipts)}
                  />
                  {idx < siteData.length - 1 && <View style={styles.siteCompDivider} />}
                </View>
              );
            })}

            {siteData.length === 0 && (
              <Text style={styles.emptyText}>No site data available</Text>
            )}
          </View>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ label, value, gradientColors, icon }: {
  label: string;
  value: string;
  gradientColors: [string, string];
  icon: string;
}) {
  return (
    <View style={statStyles.card}>
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={statStyles.iconBg}
      >
        <Text style={statStyles.icon}>{icon}</Text>
      </LinearGradient>
      <Text style={statStyles.value} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

function OverviewItem({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={overviewStyles.item}>
      <Text style={[overviewStyles.value, { color }]}>{value}</Text>
      <Text style={overviewStyles.label}>{label}</Text>
    </View>
  );
}

function BarRow({ label, pct, color, value }: { label: string; pct: number; color: string; value: string }) {
  return (
    <View style={barStyles.row}>
      <Text style={barStyles.label}>{label}</Text>
      <View style={barStyles.track}>
        <View style={[barStyles.fill, { width: `${Math.max(pct, 0.5)}%` as any, backgroundColor: color }]} />
      </View>
      <Text style={[barStyles.val, { color }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.BG_DEEP },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.LINE,
  },
  title: { fontSize: 22, fontWeight: '800', color: Colors.INK },
  subtitle: { fontSize: 13, color: Colors.INK_3, marginTop: 2 },
  scroll: { flex: 1 },
  statRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 10,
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
  cardTitle: { fontSize: 16, fontWeight: '700', color: Colors.INK, marginBottom: 4 },
  cardSubtitle: { fontSize: 12, color: Colors.INK_3, marginBottom: 12 },
  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    gap: 0,
  },
  siteCompRow: { paddingVertical: 12 },
  siteCompName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.INK,
    marginBottom: 8,
  },
  siteCompDivider: {
    height: 1,
    backgroundColor: Colors.LINE,
    marginTop: 12,
  },
  emptyText: { color: Colors.INK_3, fontSize: 14, textAlign: 'center', paddingVertical: 20 },
  loadingBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});

const statStyles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.BG_CARD,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.LINE,
    gap: 6,
  },
  iconBg: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: { fontSize: 18 },
  value: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.INK,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  label: { fontSize: 11, color: Colors.INK_3, textAlign: 'center', fontWeight: '500' },
});

const overviewStyles = StyleSheet.create({
  item: {
    width: '50%',
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  value: {
    fontSize: 18,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    marginBottom: 4,
  },
  label: { fontSize: 12, color: Colors.INK_3, fontWeight: '500' },
});

const barStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  label: {
    width: 28,
    fontSize: 11,
    color: Colors.INK_3,
    fontWeight: '600',
  },
  track: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.BG_ELEVATED,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
    minWidth: 4,
  },
  val: {
    width: 60,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
});
