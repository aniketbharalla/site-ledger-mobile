export interface Site {
  _id: string;
  code: string;
  name: string;
  location: string;
  budget: number;
  status: 'active' | 'completed' | 'on-hold';
  createdAt: string;
}

export interface Expense {
  _id: string;
  siteId: string;
  item: string;
  vendor: string;
  category: 'material' | 'labor' | 'misc';
  amount: number;
  date: string;
  status: 'paid' | 'pending';
}

export interface Payment {
  _id: string;
  siteId: string;
  clientName: string;
  milestone: string;
  amount: number;
  date: string;
}

export interface Investor {
  _id: string;
  siteId: string;
  name: string;
  amount: number;
  date: string;
}

export interface Stats {
  totalInvestment: number;
  totalExpenses: number;
  clientReceipts: number;
  netProfit: number;
  investmentDelta: number;
  expensesDelta: number;
  receiptsDelta: number;
  profitDelta: number;
  expensesByCategory: {
    material: number;
    labor: number;
    misc: number;
  };
  recentPayments: Payment[];
}

export type ExpenseCategory = 'material' | 'labor' | 'misc';
export type ExpenseStatus = 'paid' | 'pending';
export type SiteStatus = 'active' | 'completed' | 'on-hold';
export type DateRange = '7D' | '30D' | 'QTD' | 'YTD' | 'All';
