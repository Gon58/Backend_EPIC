import type { Request, Response } from "express";
import { prisma } from "../../shared/database/prisma.js";

// List transactions with optional filters and newest dates first
export const getTransactions = async (req: Request, res: Response) => {
  try {
    const userId = typeof req.query.userId === "string" ? req.query.userId : undefined;
    const accountId = typeof req.query.accountId === "string" ? req.query.accountId : undefined;
    const categoryId = typeof req.query.categoryId === "string" ? req.query.categoryId : undefined;

    const transactions = await prisma.transaction.findMany({
      where: {
        ...(userId ? { userId } : {}),
        ...(accountId ? { accountId } : {}),
        ...(categoryId ? { categoryId } : {}),
      },
      include: { category: true },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });

    return res.json(transactions);
  } catch {
    return res.status(500).json({ message: "Error listing transactions" });
  }
};

// Find a transaction by ID and include its category
export const getTransaction = async (req: Request, res: Response) => {
  try {
    const transaction = await prisma.transaction.findUnique({
      where: { id: req.params.id as string },
      include: { category: true },
    });

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    return res.json(transaction);
  } catch {
    return res.status(500).json({ message: "Error retrieving transaction" });
  }
};

// Ensure the account and category belong to the supplied user before creating
export const createTransaction = async (req: Request, res: Response) => {
  try {
    const { userId, accountId, categoryId } = req.body;

    const [account, category] = await Promise.all([
      prisma.account.findFirst({ where: { id: accountId, userId, deleted: false } }),
      prisma.category.findFirst({ where: { id: categoryId, userId } }),
    ]);

    if (!account) return res.status(404).json({ message: "Account not found for this user" });
    if (!category) return res.status(404).json({ message: "Category not found for this user" });

    const transaction = await prisma.transaction.create({
      data: { ...req.body, date: new Date(req.body.date) },
    });

    return res.status(201).json(transaction);
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2003") {
      return res.status(404).json({ message: "Account, category, or user not found" });
    }

    return res.status(500).json({ message: "Error creating transaction" });
  }
};

// Keep the transaction's account and category tied to its original user
export const updateTransaction = async (req: Request, res: Response) => {
  try {
    const existing = await prisma.transaction.findUnique({
      where: { id: req.params.id as string },
    });

    if (!existing) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    const accountId = req.body.accountId ?? existing.accountId;
    const categoryId = req.body.categoryId ?? existing.categoryId;

    const [account, category] = await Promise.all([
      prisma.account.findFirst({ where: { id: accountId, userId: existing.userId, deleted: false } }),
      prisma.category.findFirst({ where: { id: categoryId, userId: existing.userId } }),
    ]);

    if (!account) {
      return res.status(404).json({ message: "Account not found for this user" });
    }

    if (!category) {
      return res.status(404).json({ message: "Category not found for this user" });
    }

    const transaction = await prisma.transaction.update({
      where: { id: req.params.id as string },
      data: {
        ...req.body,
        ...(req.body.date ? { date: new Date(req.body.date) } : {}),
      },
    });

    return res.json(transaction);
  } catch {
    return res.status(500).json({ message: "Error updating transaction" });
  }
};

// Permanently delete the transaction
export const deleteTransaction = async (req: Request, res: Response) => {
  try {
    await prisma.transaction.delete({ where: { id: req.params.id as string } });

    return res.status(204).send();
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2025") {
      return res.status(404).json({ message: "Transaction not found" });
    }

    return res.status(500).json({ message: "Error deleting transaction" });
  }
};
