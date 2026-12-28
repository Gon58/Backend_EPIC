import type { Request, Response } from "express";
import { prisma } from "../../shared/database/prisma.js";

// List active accounts, optionally filtered by user
export const getAccounts = async (req: Request, res: Response) => {
  try {
    // Extract userId from query parameters if provided
    const userId = typeof req.query.userId === "string" ? req.query.userId : undefined;

    const accounts = await prisma.account.findMany({
      where: { deleted: false, ...(userId ? { userId } : {}) },
      orderBy: { createdAt: "desc" },
    });

    return res.json(accounts);
  } catch {
    return res.status(500).json({ message: "Error listing accounts" });
  }
};

// Find an active account by ID
export const getAccount = async (req: Request, res: Response) => {
  try {
    const account = await prisma.account.findFirst({
      where: { id: req.params.id as string, deleted: false },
    });

    if (!account) return res.status(404).json({ message: "Account not found" });

    return res.json(account);
  } catch {
    return res.status(500).json({ message: "Error retrieving account" });
  }
};

// Create an account and report missing user references
export const createAccount = async (req: Request, res: Response) => {
  try {
    const account = await prisma.account.create({ data: req.body });

    return res.status(201).json(account);
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2003") {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(500).json({ message: "Error creating account" });
  }
};

// Update an account by ID
export const updateAccount = async (req: Request, res: Response) => {
  try {
    const account = await prisma.account.update({
      where: { id: req.params.id as string },
      data: req.body,
    });

    return res.json(account);
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2025") {
      return res.status(404).json({ message: "Account not found" });
    }

    return res.status(500).json({ message: "Error updating account" });
  }
};

// Soft-delete the account to preserve its transaction history
export const deleteAccount = async (req: Request, res: Response) => {
  try {
    await prisma.account.update({
      where: { id: req.params.id as string },
      data: { deleted: true },
    });

    return res.status(204).send();
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2025") {
      return res.status(404).json({ message: "Account not found" });
    }

    return res.status(500).json({ message: "Error deleting account" });
  }
};
