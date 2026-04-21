import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Colors } from '../theme/colors';
import { Site, ExpenseCategory } from '../types';
import { createExpense } from '../api';
import { useQueryClient } from '@tanstack/react-query';

interface Props {
  visible: boolean;
  onClose: () => void;
  sites: Site[];
  defaultSiteId?: string;
}

const CATEGORIES: { key: ExpenseCategory; label: string; color: string }[] = [
  { key: 'material', label: 'Material', color: Colors.PINK },
  { key: 'labor', label: 'Labor', color: Colors.BLUE },
  { key: 'misc', label: 'Misc', color: Colors.AMBER },
];

export default function AddExpenseModal({ visible, onClose, sites, defaultSiteId }: Props) {
  const queryClient = useQueryClient();

  const [siteId, setSiteId] = useState(defaultSiteId ?? sites[0]?._id ?? '');
  const [item, setItem] = useState('');
  const [vendor, setVendor] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('material');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [submitting, setSubmitting] = useState(false);

  const reset = () => {
    setItem('');
    setVendor('');
    setAmount('');
    setCategory('material');
    setDate(new Date().toISOString().split('T')[0]);
    setSiteId(defaultSiteId ?? sites[0]?._id ?? '');
  };

  const handleSubmit = async () => {
    if (!siteId) return Alert.alert('Error', 'Please select a site');
    if (!item.trim()) return Alert.alert('Error', 'Item name is required');
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0)
      return Alert.alert('Error', 'Enter a valid amount');

    setSubmitting(true);
    try {
      await createExpense({
        siteId,
        item: item.trim(),
        vendor: vendor.trim(),
        amount: Number(amount),
        category,
        date,
        status: 'pending',
      });
      await queryClient.invalidateQueries({ queryKey: ['expenses'] });
      await queryClient.invalidateQueries({ queryKey: ['stats'] });
      reset();
      onClose();
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.message ?? 'Failed to add expense');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Add Expense</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} keyboardShouldPersistTaps="handled">
            {/* Site Picker */}
            <Text style={styles.fieldLabel}>Site</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={siteId}
                onValueChange={(v) => setSiteId(v)}
                style={styles.picker}
                dropdownIconColor={Colors.INK_3}
                itemStyle={{ color: Colors.INK }}
              >
                {sites.map((s) => (
                  <Picker.Item key={s._id} label={s.name} value={s._id} color={Colors.INK} />
                ))}
              </Picker>
            </View>

            {/* Item */}
            <Text style={styles.fieldLabel}>Item Name *</Text>
            <TextInput
              style={styles.input}
              value={item}
              onChangeText={setItem}
              placeholder="e.g. Steel Rods"
              placeholderTextColor={Colors.INK_3}
              autoCapitalize="words"
            />

            {/* Vendor */}
            <Text style={styles.fieldLabel}>Vendor</Text>
            <TextInput
              style={styles.input}
              value={vendor}
              onChangeText={setVendor}
              placeholder="e.g. ABC Suppliers"
              placeholderTextColor={Colors.INK_3}
              autoCapitalize="words"
            />

            {/* Amount */}
            <Text style={styles.fieldLabel}>Amount (₹) *</Text>
            <TextInput
              style={styles.input}
              value={amount}
              onChangeText={setAmount}
              placeholder="0"
              placeholderTextColor={Colors.INK_3}
              keyboardType="numeric"
            />

            {/* Category */}
            <Text style={styles.fieldLabel}>Category *</Text>
            <View style={styles.categoryRow}>
              {CATEGORIES.map((cat) => {
                const active = category === cat.key;
                return (
                  <TouchableOpacity
                    key={cat.key}
                    style={[
                      styles.catBtn,
                      active && { backgroundColor: cat.color, borderColor: cat.color },
                    ]}
                    onPress={() => setCategory(cat.key)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.catBtnText, active && { color: Colors.INK }]}>
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Date */}
            <Text style={styles.fieldLabel}>Date (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              value={date}
              onChangeText={setDate}
              placeholder="2024-01-01"
              placeholderTextColor={Colors.INK_3}
              keyboardType="numbers-and-punctuation"
            />

            <View style={{ height: 24 }} />
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => { reset(); onClose(); }}
              activeOpacity={0.7}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
              onPress={handleSubmit}
              disabled={submitting}
              activeOpacity={0.8}
            >
              {submitting ? (
                <ActivityIndicator color={Colors.BG_DEEP} />
              ) : (
                <Text style={styles.submitBtnText}>Add Expense</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.BG_CARD,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '92%',
    borderTopWidth: 1,
    borderColor: Colors.LINE_2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.LINE,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: Colors.INK,
  },
  closeBtn: {
    padding: 4,
  },
  closeBtnText: {
    fontSize: 18,
    color: Colors.INK_3,
  },
  body: {
    padding: 20,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.INK_2,
    marginBottom: 6,
    marginTop: 4,
  },
  input: {
    backgroundColor: Colors.BG_ELEVATED,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.LINE_2,
    color: Colors.INK,
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
  },
  pickerWrapper: {
    backgroundColor: Colors.BG_ELEVATED,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.LINE_2,
    marginBottom: 14,
    overflow: 'hidden',
  },
  picker: {
    color: Colors.INK,
    backgroundColor: 'transparent',
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  catBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.LINE_2,
    alignItems: 'center',
    backgroundColor: Colors.BG_ELEVATED,
  },
  catBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.INK_3,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.LINE,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.LINE_2,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.INK_2,
  },
  submitBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.CYAN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.BG_DEEP,
  },
});
