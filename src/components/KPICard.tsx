import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';
import { fmtINR, fmtPercent } from '../utils/format';

interface Props {
  label: string;
  value: number;
  delta: number;
  icon: string;
  gradientColors: [string, string];
}

export default function KPICard({ label, value, delta, icon, gradientColors }: Props) {
  const isPositive = delta >= 0;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.iconTile}
        >
          <Text style={styles.iconText}>{icon}</Text>
        </LinearGradient>
        <View style={[styles.deltaChip, { backgroundColor: isPositive ? 'rgba(1,181,116,0.15)' : 'rgba(227,26,26,0.15)' }]}>
          <Text style={[styles.deltaText, { color: isPositive ? Colors.GREEN : Colors.RED }]}>
            {fmtPercent(delta)}
          </Text>
        </View>
      </View>
      <Text style={styles.value} numberOfLines={1}>{fmtINR(value)}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.BG_CARD,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.LINE,
    margin: 4,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 18,
  },
  deltaChip: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  deltaText: {
    fontSize: 11,
    fontWeight: '700',
  },
  value: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.INK,
    fontVariant: ['tabular-nums'],
    marginBottom: 4,
  },
  label: {
    fontSize: 12,
    color: Colors.INK_3,
    fontWeight: '500',
  },
});
