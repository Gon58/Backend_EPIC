import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../../shared/database/prisma.js";

// Exclude password hashes and other private fields from user responses
const publicSelect = {
  id: true,
  email: true,
  name: true,
  birthDate: true,
  isAdmin: true,
  createdAt: true,
};

// List active users with only public fields
export const getUsers = async (_req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      where: { deleted: false },
      select: publicSelect,
      orderBy: { createdAt: "desc" },
    });

    return res.json(users);
  } catch {
    return res.status(500).json({ message: "Error listing users" });
  }
};

// Find one active user by ID
export const getUser = async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findFirst({
      where: { id: req.params.id as string, deleted: false },
      select: publicSelect,
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json(user);
  } catch {
    return res.status(500).json({ message: "Error retrieving user" });
  }
};

// Create a user and hash the password before storing it
export const createUser = async (req: Request, res: Response) => {
  try {
    const { email, name, birthDate, password, isAdmin } = req.body;

    const user = await prisma.user.create({
      data: {
        email,
        name,
        birthDate: new Date(birthDate),
        isAdmin: isAdmin ?? false,
        hashPassword: await bcrypt.hash(password, 12),
      },
      select: publicSelect,
    });

    return res.status(201).json(user);
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return res.status(409).json({ message: "Email already registered" });
    }
    return res.status(500).json({ message: "Error creating user" });
  }
};

// Convert optional password and date fields before updating the user
export const updateUser = async (req: Request, res: Response) => {
  try {
    const { password, birthDate, ...data } = req.body;
    const updateData: Record<string, unknown> = { ...data };

    if (password) {
      updateData.hashPassword = await bcrypt.hash(password, 12);
    }

    if (birthDate) {
      updateData.birthDate = new Date(birthDate);
    }

    const user = await prisma.user.update({
      where: { id: req.params.id as string },
      data: updateData,
      select: publicSelect,
    });

    return res.json(user);
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2025") {
      return res.status(404).json({ message: "User not found" });
    }

    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return res.status(409).json({ message: "Email already registered" });
    }

    return res.status(500).json({ message: "Error updating user" });
  }
};

// Soft-delete the user so existing related records remain intact
export const deleteUser = async (req: Request, res: Response) => {
  try {
    await prisma.user.update({
      where: { id: req.params.id as string },
      data: { deleted: true },
    });

    return res.status(204).send();
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2025") {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(500).json({ message: "Error deleting user" });
  }
};
