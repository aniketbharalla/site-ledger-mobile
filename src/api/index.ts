import axios from 'axios';
import { API_URL } from '../config';
import { Site, Expense, Payment, Investor, Stats } from '../types';

const client = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

export async function fetchSites(): Promise<Site[]> {
  const { data } = await client.get<Site[]>('/sites');
  return data;
}

export async function fetchExpenses(siteId?: string): Promise<Expense[]> {
  const params = siteId ? { siteId } : {};
  const { data } = await client.get<Expense[]>('/expenses', { params });
  return data;
}

export async function fetchPayments(siteId?: string): Promise<Payment[]> {
  const params = siteId ? { siteId } : {};
  const { data } = await client.get<Payment[]>('/payments', { params });
  return data;
}

export async function fetchInvestors(siteId?: string): Promise<Investor[]> {
  const params = siteId ? { siteId } : {};
  const { data } = await client.get<Investor[]>('/investors', { params });
  return data;
}

export async function fetchStats(siteIds: string[]): Promise<Stats> {
  const params = siteIds.length > 0 ? { siteIds: siteIds.join(',') } : {};
  const { data } = await client.get<Stats>('/stats', { params });
  return data;
}

export interface CreateExpensePayload {
  siteId: string;
  item: string;
  vendor: string;
  amount: number;
  category: 'material' | 'labor' | 'misc';
  date: string;
  status: 'paid' | 'pending';
}

export async function createExpense(payload: CreateExpensePayload): Promise<Expense> {
  const { data } = await client.post<Expense>('/expenses', payload);
  return data;
}
