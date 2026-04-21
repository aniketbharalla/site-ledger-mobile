import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { Colors } from '../theme/colors';
import { fmtINR } from '../utils/format';

interface Segment {
  label: string;
  value: number;
  color: string;
}

interface Props {
  segments: Segment[];
  centerLabel?: string;
}

const CX = 110;
const CY = 110;
const R = 90;
const r = 62;

function polarToCart(cx: number, cy: number, radius: number, angleRad: number) {
  return {
    x: cx + radius * Math.cos(angleRad - Math.PI / 2),
    y: cy + radius * Math.sin(angleRad - Math.PI / 2),
  };
}

function donutArcPath(cx: number, cy: number, outerR: number, innerR: number, startAngle: number, endAngle: number): string {
  const gap = 0.02;
  const s = startAngle + gap;
  const e = endAngle - gap;

  if (e <= s) return '';

  const largeArc = e - s > Math.PI ? 1 : 0;

  const o1 = polarToCart(cx, cy, outerR, s);
  const o2 = polarToCart(cx, cy, outerR, e);
  const i1 = polarToCart(cx, cy, innerR, e);
  const i2 = polarToCart(cx, cy, innerR, s);

  return [
    `M ${o1.x} ${o1.y}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${o2.x} ${o2.y}`,
    `L ${i1.x} ${i1.y}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${i2.x} ${i2.y}`,
    'Z',
  ].join(' ');
}

export default function DonutChart({ segments, centerLabel = 'Total' }: Props) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const total = segments.reduce((s, seg) => s + seg.value, 0);

  const activeSegment = activeIdx !== null ? segments[activeIdx] : null;
  const centerValue = activeSegment ? activeSegment.value : total;
  const centerText = activeSegment ? activeSegment.label : centerLabel;

  if (total === 0) {
    return (
      <View style={styles.container}>
        <Svg width={220} height={220} viewBox="0 0 220 220">
          <Circle cx={CX} cy={CY} r={R} fill="none" stroke={Colors.LINE_2} strokeWidth={R - r} />
        </Svg>
        <View style={styles.centerOverlay}>
          <Text style={styles.centerValue}>₹0</Text>
          <Text style={styles.centerLabel}>No Data</Text>
        </View>
        <View style={styles.legend}>
          {segments.map((seg) => (
            <View key={seg.label} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: seg.color }]} />
              <Text style={styles.legendLabel}>{seg.label}</Text>
              <Text style={styles.legendValue}>{fmtINR(seg.value)}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  }

  let cumAngle = 0;
  const arcs = segments.map((seg, idx) => {
    const fraction = seg.value / total;
    const start = cumAngle * 2 * Math.PI;
    cumAngle += fraction;
    const end = cumAngle * 2 * Math.PI;
    const isActive = activeIdx === idx;
    const scale = isActive ? 1.06 : 1;
    return { seg, start, end, idx, scale };
  });

  return (
    <View style={styles.container}>
      <View>
        <Svg width={220} height={220} viewBox="0 0 220 220">
          {arcs.map(({ seg, start, end, idx, scale }) => {
            const path = donutArcPath(CX, CY, R * scale, r * scale, start, end);
            return (
              <Path
                key={seg.label}
                d={path}
                fill={seg.color}
                opacity={activeIdx !== null && activeIdx !== idx ? 0.45 : 1}
                onPress={() => setActiveIdx(activeIdx === idx ? null : idx)}
              />
            );
          })}
        </Svg>
        <View style={styles.centerOverlay} pointerEvents="none">
          <Text style={styles.centerValue} numberOfLines={1}>{fmtINR(centerValue)}</Text>
          <Text style={styles.centerLabel}>{centerText}</Text>
        </View>
      </View>

      <View style={styles.legend}>
        {segments.map((seg, idx) => (
          <TouchableOpacity
            key={seg.label}
            style={styles.legendItem}
            onPress={() => setActiveIdx(activeIdx === idx ? null : idx)}
            activeOpacity={0.7}
          >
            <View style={[styles.legendDot, { backgroundColor: seg.color }]} />
            <Text style={[styles.legendLabel, activeIdx === idx && styles.legendLabelActive]}>
              {seg.label}
            </Text>
            <Text style={[styles.legendValue, { color: seg.color }]}>{fmtINR(seg.value)}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  centerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerValue: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.INK,
    fontVariant: ['tabular-nums'],
  },
  centerLabel: {
    fontSize: 12,
    color: Colors.INK_3,
    marginTop: 2,
  },
  legend: {
    width: '100%',
    marginTop: 16,
    paddingHorizontal: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: Colors.LINE,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  legendLabel: {
    flex: 1,
    fontSize: 13,
    color: Colors.INK_2,
    fontWeight: '500',
  },
  legendLabelActive: {
    color: Colors.INK,
    fontWeight: '700',
  },
  legendValue: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
});
