import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/server-auth";

export async function GET() {
  const { session, error } = await requireAuth();
  if (error) return error;

  const userId = session!.user!.id!;
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const [accounts, monthlyIncome, monthlyExpenses, recentTransactions, monthlyData] =
    await Promise.all([
      prisma.financialAccount.findMany({ where: { userId } }),

      prisma.transaction.aggregate({
        where: {
          userId,
          type: "income",
          date: { gte: startOfMonth, lte: endOfMonth },
        },
        _sum: { amount: true },
      }),

      prisma.transaction.aggregate({
        where: {
          userId,
          type: "expense",
          date: { gte: startOfMonth, lte: endOfMonth },
        },
        _sum: { amount: true },
      }),

      prisma.transaction.findMany({
        where: { userId },
        include: { category: true, account: true },
        orderBy: { date: "desc" },
        take: 10,
      }),

      // Last 6 months data
      Promise.all(
        Array.from({ length: 6 }, (_, i) => {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
          const start = new Date(d.getFullYear(), d.getMonth(), 1);
          const end = new Date(d.getFullYear(), d.getMonth() + 1, 0);
          return Promise.all([
            prisma.transaction.aggregate({
              where: { userId, type: "income", date: { gte: start, lte: end } },
              _sum: { amount: true },
            }),
            prisma.transaction.aggregate({
              where: { userId, type: "expense", date: { gte: start, lte: end } },
              _sum: { amount: true },
            }),
          ]).then(([inc, exp]) => ({
            month: d.toLocaleString("default", { month: "short" }),
            income: inc._sum.amount || 0,
            expenses: exp._sum.amount || 0,
          }));
        })
      ),
    ]);

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  // Spending by category for current month
  const expensesByCategory = await prisma.transaction.groupBy({
    by: ["categoryId"],
    where: {
      userId,
      type: "expense",
      date: { gte: startOfMonth, lte: endOfMonth },
    },
    _sum: { amount: true },
  });

  const categoryDetails = await Promise.all(
    expensesByCategory.map(async (item) => {
      const category = await prisma.category.findUnique({
        where: { id: item.categoryId },
      });
      return {
        name: category?.name || "Unknown",
        value: item._sum.amount || 0,
        color: category?.color || "#6B7280",
      };
    })
  );

  return NextResponse.json({
    totalBalance,
    monthlyIncome: monthlyIncome._sum.amount || 0,
    monthlyExpenses: monthlyExpenses._sum.amount || 0,
    recentTransactions,
    monthlyData: monthlyData.reverse(),
    expensesByCategory: categoryDetails,
  });
}
