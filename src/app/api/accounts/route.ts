import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/server-auth";
import { z } from "zod";

const accountSchema = z.object({
  name: z.string().min(1),
  type: z.enum(["cash", "bank", "credit", "savings"]),
  balance: z.number().default(0),
  currency: z.string().default("USD"),
  color: z.string().default("#3B82F6"),
});

export async function GET() {
  const { session, error } = await requireAuth();
  if (error) return error;

  const accounts = await prisma.financialAccount.findMany({
    where: { userId: session!.user!.id! },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(accounts);
}

export async function POST(request: NextRequest) {
  const { session, error } = await requireAuth();
  if (error) return error;

  try {
    const body = await request.json();
    const data = accountSchema.parse(body);

    const account = await prisma.financialAccount.create({
      data: { ...data, userId: session!.user!.id! },
    });

    return NextResponse.json(account, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
