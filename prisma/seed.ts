import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma";
import bcrypt from "bcryptjs";

async function main() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
  const prisma = new PrismaClient({ adapter });

  console.log("Seeding database...");

  // Create demo user
  const hashedPassword = await bcrypt.hash("password123", 12);

  const user = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: {},
    create: {
      name: "Demo User",
      email: "demo@example.com",
      password: hashedPassword,
      currency: "USD",
    },
  });

  console.log("Created user:", user.email);

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { id: `${user.id}-salary` },
      update: {},
      create: { id: `${user.id}-salary`, userId: user.id, name: "Salary", type: "income", icon: "briefcase", color: "#10B981" },
    }),
    prisma.category.upsert({
      where: { id: `${user.id}-food` },
      update: {},
      create: { id: `${user.id}-food`, userId: user.id, name: "Food & Dining", type: "expense", icon: "utensils", color: "#EF4444" },
    }),
    prisma.category.upsert({
      where: { id: `${user.id}-transport` },
      update: {},
      create: { id: `${user.id}-transport`, userId: user.id, name: "Transportation", type: "expense", icon: "car", color: "#3B82F6" },
    }),
    prisma.category.upsert({
      where: { id: `${user.id}-entertainment` },
      update: {},
      create: { id: `${user.id}-entertainment`, userId: user.id, name: "Entertainment", type: "expense", icon: "film", color: "#8B5CF6" },
    }),
    prisma.category.upsert({
      where: { id: `${user.id}-shopping` },
      update: {},
      create: { id: `${user.id}-shopping`, userId: user.id, name: "Shopping", type: "expense", icon: "shopping-cart", color: "#EC4899" },
    }),
  ]);

  // Create accounts
  const account = await prisma.financialAccount.upsert({
    where: { id: `${user.id}-main` },
    update: {},
    create: {
      id: `${user.id}-main`,
      userId: user.id,
      name: "Main Account",
      type: "bank",
      balance: 5000,
      color: "#3B82F6",
    },
  });

  // Create sample transactions for last 3 months
  const now = new Date();
  const sampleTransactions = [
    { amount: 3500, type: "income", categoryId: categories[0].id, description: "Monthly salary", daysAgo: 5 },
    { amount: 120, type: "expense", categoryId: categories[1].id, description: "Grocery shopping", daysAgo: 3 },
    { amount: 45, type: "expense", categoryId: categories[2].id, description: "Gas", daysAgo: 4 },
    { amount: 85, type: "expense", categoryId: categories[3].id, description: "Netflix & Spotify", daysAgo: 7 },
    { amount: 200, type: "expense", categoryId: categories[4].id, description: "New clothes", daysAgo: 10 },
  ];

  for (const tx of sampleTransactions) {
    const date = new Date(now);
    date.setDate(date.getDate() - tx.daysAgo);
    await prisma.transaction.create({
      data: {
        userId: user.id,
        accountId: account.id,
        categoryId: tx.categoryId,
        amount: tx.amount,
        type: tx.type as "income" | "expense",
        description: tx.description,
        date,
      },
    });
  }

  // Create a budget
  await prisma.budget.upsert({
    where: {
      userId_categoryId_month_year: {
        userId: user.id,
        categoryId: categories[1].id,
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      },
    },
    update: {},
    create: {
      userId: user.id,
      categoryId: categories[1].id,
      amount: 500,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    },
  });

  console.log("Seed complete!");
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
