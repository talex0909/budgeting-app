import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const signupSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password } = signupSchema.parse(body);

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword },
    });

    // Create default categories for the new user
    await prisma.category.createMany({
      data: [
        { userId: user.id, name: "Salary", type: "income", icon: "briefcase", color: "#10B981" },
        { userId: user.id, name: "Freelance", type: "income", icon: "laptop", color: "#6366F1" },
        { userId: user.id, name: "Investment", type: "income", icon: "trending-up", color: "#F59E0B" },
        { userId: user.id, name: "Food & Dining", type: "expense", icon: "utensils", color: "#EF4444" },
        { userId: user.id, name: "Shopping", type: "expense", icon: "shopping-cart", color: "#8B5CF6" },
        { userId: user.id, name: "Transportation", type: "expense", icon: "car", color: "#3B82F6" },
        { userId: user.id, name: "Entertainment", type: "expense", icon: "film", color: "#EC4899" },
        { userId: user.id, name: "Healthcare", type: "expense", icon: "heart", color: "#14B8A6" },
        { userId: user.id, name: "Utilities", type: "expense", icon: "zap", color: "#F97316" },
        { userId: user.id, name: "Housing", type: "expense", icon: "home", color: "#6B7280" },
      ],
    });

    // Create a default bank account
    await prisma.financialAccount.create({
      data: {
        userId: user.id,
        name: "Main Account",
        type: "bank",
        balance: 0,
        color: "#3B82F6",
      },
    });

    return NextResponse.json({ message: "User created successfully" }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    console.error("Signup error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
