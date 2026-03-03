import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/server-auth";
import { z } from "zod";

const transferSchema = z.object({
  fromAccountId: z.string(),
  toAccountId: z.string(),
  amount: z.number().positive(),
  description: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const { session, error } = await requireAuth();
  if (error) return error;

  try {
    const body = await request.json();
    const { fromAccountId, toAccountId, amount, description } = transferSchema.parse(body);

    const userId = session!.user!.id!;

    // Verify both accounts belong to the user
    const fromAccount = await prisma.financialAccount.findFirst({
      where: { id: fromAccountId, userId },
    });
    const toAccount = await prisma.financialAccount.findFirst({
      where: { id: toAccountId, userId },
    });

    if (!fromAccount || !toAccount) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    if (fromAccount.balance < amount) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
    }

    // Perform the transfer atomically
    await prisma.$transaction([
      prisma.financialAccount.update({
        where: { id: fromAccountId },
        data: { balance: { decrement: amount } },
      }),
      prisma.financialAccount.update({
        where: { id: toAccountId },
        data: { balance: { increment: amount } },
      }),
    ]);

    return NextResponse.json({ message: "Transfer successful" });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
