import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { Colors } from '../theme/colors';
import { Site } from '../types';

interface Props {
  sites: Site[];
  selectedIds: string[];
  onChangeSelected: (ids: string[]) => void;
}

const SITE_COLORS = [Colors.CYAN, Colors.BLUE, Colors.PURPLE, Colors.PINK, Colors.GREEN, Colors.AMBER];

export function getSiteColor(index: number): string {
  return SITE_COLORS[index % SITE_COLORS.length];
}

export default function SiteSwitcher({ sites, selectedIds, onChangeSelected }: Props) {
  const [visible, setVisible] = useState(false);
  const [draft, setDraft] = useState<string[]>(selectedIds);

  const open = () => {
    setDraft(selectedIds);
    setVisible(true);
  };

  const apply = () => {
    onChangeSelected(draft);
    setVisible(false);
  };

  const toggle = (id: string) => {
    setDraft((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectAll = () => setDraft(sites.map((s) => s._id));
  const clearAll = () => setDraft([]);

  const label =
    selectedIds.length === 0 || selectedIds.length === sites.length
      ? 'All Sites'
      : selectedIds.length === 1
      ? sites.find((s) => s._id === selectedIds[0])?.name ?? '1 Site'
      : `${selectedIds.length} Sites`;

  return (
    <>
      <TouchableOpacity style={styles.trigger} onPress={open} activeOpacity={0.7}>
        <Text style={styles.triggerText}>{label}</Text>
        <Text style={styles.arrow}>▾</Text>
      </TouchableOpacity>

      <Modal visible={visible} animationType="slide" transparent>
        <View style={styles.overlay}>
          <SafeAreaView style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Select Sites</Text>
              <TouchableOpacity onPress={() => setVisible(false)}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.quickRow}>
              <TouchableOpacity onPress={selectAll} style={styles.quickBtn}>
                <Text style={styles.quickBtnText}>Select All</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={clearAll} style={styles.quickBtn}>
                <Text style={styles.quickBtnText}>Clear</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.list}>
              {sites.map((site, idx) => {
                const checked = draft.includes(site._id);
                const color = getSiteColor(idx);
                return (
                  <TouchableOpacity
                    key={site._id}
                    style={[styles.siteRow, checked && styles.siteRowChecked]}
                    onPress={() => toggle(site._id)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.avatar, { backgroundColor: color }]}>
                      <Text style={styles.avatarText}>{site.code?.slice(0, 2).toUpperCase() ?? 'S'}</Text>
                    </View>
                    <View style={styles.siteInfo}>
                      <Text style={styles.siteName}>{site.name}</Text>
                      <Text style={styles.siteLocation}>{site.location}</Text>
                    </View>
                    <View style={[styles.checkbox, checked && { backgroundColor: Colors.CYAN, borderColor: Colors.CYAN }]}>
                      {checked && <Text style={styles.checkmark}>✓</Text>}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.footer}>
              <TouchableOpacity style={styles.applyBtn} onPress={apply} activeOpacity={0.8}>
                <Text style={styles.applyBtnText}>Apply ({draft.length} selected)</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.BG_ELEVATED,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: Colors.LINE_2,
    gap: 6,
  },
  triggerText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.INK,
  },
  arrow: {
    fontSize: 12,
    color: Colors.INK_3,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.BG_CARD,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    borderTopWidth: 1,
    borderColor: Colors.LINE_2,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.LINE,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.INK,
  },
  closeBtn: {
    fontSize: 18,
    color: Colors.INK_3,
    padding: 4,
  },
  quickRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  quickBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.LINE_2,
    backgroundColor: Colors.BG_ELEVATED,
  },
  quickBtnText: {
    fontSize: 13,
    color: Colors.CYAN,
    fontWeight: '600',
  },
  list: {
    flex: 1,
    paddingHorizontal: 16,
  },
  siteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 6,
    backgroundColor: Colors.BG_ELEVATED,
    borderWidth: 1,
    borderColor: Colors.LINE,
  },
  siteRowChecked: {
    borderColor: Colors.CYAN,
    backgroundColor: 'rgba(1,181,236,0.08)',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.INK,
  },
  siteInfo: {
    flex: 1,
  },
  siteName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.INK,
  },
  siteLocation: {
    fontSize: 12,
    color: Colors.INK_3,
    marginTop: 2,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.LINE_2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    fontSize: 13,
    color: Colors.BG_DEEP,
    fontWeight: '700',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.LINE,
  },
  applyBtn: {
    backgroundColor: Colors.CYAN,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  applyBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.BG_DEEP,
  },
});
