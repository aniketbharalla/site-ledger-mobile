import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { fetchSites, fetchExpenses, fetchPayments } from '../api';
import { Colors } from '../theme/colors';
import SiteCard from '../components/SiteCard';
import { getSiteColor } from '../components/SiteSwitcher';
import { Site } from '../types';

export default function SitesScreen() {
  const [refreshing, setRefreshing] = useState(false);

  const { data: sites = [], isLoading, refetch } = useQuery({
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

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const getExpensesForSite = (siteId: string) =>
    allExpenses.filter((e) => e.siteId === siteId).reduce((s, e) => s + e.amount, 0);

  const getReceiptsForSite = (siteId: string) =>
    allPayments.filter((p) => p.siteId === siteId).reduce((s, p) => s + p.amount, 0);

  const renderItem = ({ item, index }: { item: Site; index: number }) => (
    <SiteCard
      site={item}
      totalExpenses={getExpensesForSite(item._id)}
      totalReceipts={getReceiptsForSite(item._id)}
      colorAccent={getSiteColor(index)}
      onPress={() => {}}
    />
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>All Projects</Text>
          <Text style={styles.subtitle}>{sites.length} sites</Text>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={Colors.CYAN} size="large" />
          <Text style={styles.loadingText}>Loading sites...</Text>
        </View>
      ) : sites.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyIcon}>🏗️</Text>
          <Text style={styles.emptyTitle}>No Sites Found</Text>
          <Text style={styles.emptySubtitle}>Add construction sites in the backend</Text>
        </View>
      ) : (
        <FlatList
          data={sites}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.CYAN} />
          }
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
  list: {
    paddingTop: 16,
    paddingBottom: 32,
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
});
