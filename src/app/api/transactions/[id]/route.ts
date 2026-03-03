import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/server-auth";
import { z } from "zod";

const updateSchema = z.object({
  accountId: z.string().optional(),
  categoryId: z.string().optional(),
  amount: z.number().positive().optional(),
  type: z.enum(["income", "expense"]).optional(),
  description: z.string().optional(),
  date: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAuth();
  if (error) return error;
  const { id } = await params;
  const userId = session!.user!.id!;

  try {
    const body = await request.json();
    const data = updateSchema.parse(body);

    // Get original transaction to reverse balance
    const original = await prisma.transaction.findFirst({
      where: { id, userId },
    });

    if (!original) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      // Reverse original balance effect
      if (original.type === "income") {
        await tx.financialAccount.update({
          where: { id: original.accountId },
          data: { balance: { decrement: original.amount } },
        });
      } else {
        await tx.financialAccount.update({
          where: { id: original.accountId },
          data: { balance: { increment: original.amount } },
        });
      }

      const newTransaction = await tx.transaction.update({
        where: { id },
        data: {
          ...data,
          date: data.date ? new Date(data.date) : undefined,
        },
        include: { category: true, account: true },
      });

      // Apply new balance effect
      const targetAccountId = data.accountId || original.accountId;
      const newType = data.type || original.type;
      const newAmount = data.amount || original.amount;

      if (newType === "income") {
        await tx.financialAccount.update({
          where: { id: targetAccountId },
          data: { balance: { increment: newAmount } },
        });
      } else {
        await tx.financialAccount.update({
          where: { id: targetAccountId },
          data: { balance: { decrement: newAmount } },
        });
      }

      return newTransaction;
    });

    return NextResponse.json(updated);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAuth();
  if (error) return error;
  const { id } = await params;
  const userId = session!.user!.id!;

  const transaction = await prisma.transaction.findFirst({
    where: { id, userId },
  });

  if (!transaction) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.transaction.delete({ where: { id } });

    // Reverse balance effect
    if (transaction.type === "income") {
      await tx.financialAccount.update({
        where: { id: transaction.accountId },
        data: { balance: { decrement: transaction.amount } },
      });
    } else {
      await tx.financialAccount.update({
        where: { id: transaction.accountId },
        data: { balance: { increment: transaction.amount } },
      });
    }
  });

  return NextResponse.json({ message: "Deleted" });
}
