"use client";

import { useState, useEffect } from "react";
import { Wallet, TrendingUp, TrendingDown, Target } from "lucide-react";
import { Card, StatCard } from "@/components/ui/Card";
import MonthlyChart from "@/components/charts/MonthlyChart";
import CategoryPieChart from "@/components/charts/CategoryPieChart";
import { useCurrency } from "@/context/CurrencyContext";
import { DashboardData, Transaction } from "@/types";
import { format } from "date-fns";

export default function DashboardPage() {
  const { format: formatAmount } = useCurrency();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const balance = data?.totalBalance ?? 0;
  const income = data?.monthlyIncome ?? 0;
  const expenses = data?.monthlyExpenses ?? 0;
  const remaining = income - expenses;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          {format(new Date(), "MMMM yyyy")} overview
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Balance"
          value={formatAmount(balance)}
          icon={<Wallet className="w-6 h-6" />}
          iconColor="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
        />
        <StatCard
          title="Monthly Income"
          value={formatAmount(income)}
          icon={<TrendingUp className="w-6 h-6" />}
          iconColor="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
          changeType="positive"
        />
        <StatCard
          title="Monthly Expenses"
          value={formatAmount(expenses)}
          icon={<TrendingDown className="w-6 h-6" />}
          iconColor="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400"
          changeType="negative"
        />
        <StatCard
          title="Remaining Budget"
          value={formatAmount(remaining)}
          icon={<Target className="w-6 h-6" />}
          iconColor="bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400"
          changeType={remaining >= 0 ? "positive" : "negative"}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Income vs Expenses (Last 6 Months)
          </h2>
          <MonthlyChart data={data?.monthlyData ?? []} />
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Spending by Category
          </h2>
          <CategoryPieChart data={data?.expensesByCategory ?? []} />
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Recent Transactions
        </h2>
        {(!data?.recentTransactions || data.recentTransactions.length === 0) ? (
          <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-8">
            No transactions yet. Add your first transaction!
          </p>
        ) : (
          <div className="space-y-3">
            {data.recentTransactions.map((tx: Transaction) => (
              <div
                key={tx.id}
                className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold"
                    style={{ backgroundColor: tx.category?.color || "#6B7280" }}
                  >
                    {tx.category?.name?.[0] || "?"}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {tx.description || tx.category?.name || "Transaction"}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {format(new Date(tx.date), "MMM d, yyyy")} · {tx.account?.name}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-sm font-semibold ${
                    tx.type === "income"
                      ? "text-green-600 dark:text-green-400"
                      : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {tx.type === "income" ? "+" : "-"}{formatAmount(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
