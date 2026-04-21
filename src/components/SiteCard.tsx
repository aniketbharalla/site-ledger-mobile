import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../theme/colors';
import { Site } from '../types';
import { fmtINR } from '../utils/format';

interface Props {
  site: Site;
  totalExpenses: number;
  totalReceipts: number;
  colorAccent: string;
  onPress: () => void;
}

export default function SiteCard({ site, totalExpenses, totalReceipts, colorAccent, onPress }: Props) {
  const profit = totalReceipts - totalExpenses;
  const burnRate = site.budget > 0 ? Math.min((totalExpenses / site.budget) * 100, 100) : 0;
  const isActive = site.status === 'active';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: colorAccent }]}>
          <Text style={styles.avatarText}>{site.code?.slice(0, 2).toUpperCase() ?? 'S'}</Text>
        </View>
        <View style={styles.titleBlock}>
          <Text style={styles.siteName} numberOfLines={1}>{site.name}</Text>
          <Text style={styles.siteLocation} numberOfLines={1}>{site.location}</Text>
        </View>
        <View style={[styles.statusChip, isActive ? styles.chipActive : styles.chipCompleted]}>
          <Text style={[styles.statusText, { color: isActive ? Colors.GREEN : Colors.INK_3 }]}>
            {site.status.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.statsRow}>
        <StatItem label="Budget" value={fmtINR(site.budget)} color={Colors.BLUE} />
        <StatItem label="Spent" value={fmtINR(totalExpenses)} color={Colors.PINK} />
        <StatItem label="Profit" value={fmtINR(profit)} color={profit >= 0 ? Colors.GREEN : Colors.RED} />
      </View>

      <View style={styles.burnSection}>
        <View style={styles.burnLabelRow}>
          <Text style={styles.burnLabel}>Burn Rate</Text>
          <Text style={styles.burnPercent}>{burnRate.toFixed(1)}%</Text>
        </View>
        <View style={styles.progressBg}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${burnRate}%` as any,
                backgroundColor: burnRate > 85 ? Colors.RED : burnRate > 60 ? Colors.AMBER : Colors.GREEN,
              },
            ]}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
}

function StatItem({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.statItem}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.BG_CARD,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.LINE,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.INK,
  },
  titleBlock: {
    flex: 1,
  },
  siteName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.INK,
  },
  siteLocation: {
    fontSize: 12,
    color: Colors.INK_3,
    marginTop: 2,
  },
  statusChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  chipActive: {
    backgroundColor: 'rgba(1,181,116,0.15)',
  },
  chipCompleted: {
    backgroundColor: 'rgba(113,128,150,0.15)',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.LINE,
    marginVertical: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontSize: 11,
    color: Colors.INK_3,
    marginTop: 3,
  },
  burnSection: {},
  burnLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  burnLabel: {
    fontSize: 12,
    color: Colors.INK_3,
  },
  burnPercent: {
    fontSize: 12,
    color: Colors.INK_2,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  progressBg: {
    height: 6,
    backgroundColor: Colors.BG_ELEVATED,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
});
