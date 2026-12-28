import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../../shared/database/prisma.js";
import { signToken } from "../../shared/utils/jwt.js";

// Restrict authentication responses to fields safe to return to clients
const publicUser = {
  id: true,
  email: true,
  name: true,
  birthDate: true,
  isAdmin: true,
  createdAt: true,
};

// Register a user after hashing their password
export const register = async (req: Request, res: Response) => {
  try {
    const { email, name, birthDate, password } = req.body;
    const hashPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        name,
        birthDate: new Date(birthDate),
        hashPassword,
      },
      select: publicUser,
    });

    return res.status(201).json(user);
  } catch (error: unknown) {
    console.error("User registration failed:", error);

    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return res.status(409).json({ message: "Email already registered" });
    }

    return res.status(500).json({ message: "Error creating user" });
  }
};

// Check credentials and issue a JWT for active users
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findFirst({ where: { email, deleted: false } });

    if (!user || !(await bcrypt.compare(password, user.hashPassword))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      isAdmin: user.isAdmin,
    });
    const { hashPassword: _hashPassword, deleted: _deleted, ...publicData } = user;

    return res.json({ token, user: publicData });
  } catch {
    return res.status(500).json({ message: "Error signing in" });
  }
};