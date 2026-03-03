import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/server-auth";
import { z } from "zod";

const budgetSchema = z.object({
  categoryId: z.string(),
  amount: z.number().positive(),
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2000),
});

export async function GET(request: NextRequest) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const month = parseInt(searchParams.get("month") || String(new Date().getMonth() + 1));
  const year = parseInt(searchParams.get("year") || String(new Date().getFullYear()));

  const budgets = await prisma.budget.findMany({
    where: {
      userId: session!.user!.id!,
      month,
      year,
    },
    include: { category: true },
  });

  // Calculate spent for each budget
  const budgetsWithSpent = await Promise.all(
    budgets.map(async (budget) => {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);

      const spent = await prisma.transaction.aggregate({
        where: {
          userId: session!.user!.id!,
          categoryId: budget.categoryId,
          type: "expense",
          date: { gte: startDate, lte: endDate },
        },
        _sum: { amount: true },
      });

      return {
        ...budget,
        spent: spent._sum.amount || 0,
      };
    })
  );

  return NextResponse.json(budgetsWithSpent);
}

export async function POST(request: NextRequest) {
  const { session, error } = await requireAuth();
  if (error) return error;

  try {
    const body = await request.json();
    const data = budgetSchema.parse(body);

    const budget = await prisma.budget.upsert({
      where: {
        userId_categoryId_month_year: {
          userId: session!.user!.id!,
          categoryId: data.categoryId,
          month: data.month,
          year: data.year,
        },
      },
      update: { amount: data.amount },
      create: { ...data, userId: session!.user!.id! },
      include: { category: true },
    });

    return NextResponse.json(budget, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
