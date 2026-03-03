export interface FinancialAccount {
  id: string;
  userId: string;
  name: string;
  type: "cash" | "bank" | "credit" | "savings";
  balance: number;
  currency: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  userId: string;
  name: string;
  type: "income" | "expense";
  icon: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  accountId: string;
  categoryId: string;
  amount: number;
  type: "income" | "expense";
  description?: string;
  date: string;
  tags: string[];
  isRecurring: boolean;
  recurringPeriod?: string;
  createdAt: string;
  updatedAt: string;
  category?: Category;
  account?: FinancialAccount;
}

export interface Budget {
  id: string;
  userId: string;
  categoryId: string;
  amount: number;
  month: number;
  year: number;
  spent: number;
  createdAt: string;
  updatedAt: string;
  category?: Category;
}

export interface DashboardData {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  recentTransactions: Transaction[];
  monthlyData: { month: string; income: number; expenses: number }[];
  expensesByCategory: { name: string; value: number; color: string }[];
}

export interface UserSettings {
  id: string;
  name?: string;
  email: string;
  image?: string;
  currency: string;
  theme: string;
  createdAt: string;
}
