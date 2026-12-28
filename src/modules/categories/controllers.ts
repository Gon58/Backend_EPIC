import type { Request, Response } from "express";
import { prisma } from "../../shared/database/prisma.js";

// List categories, optionally filtered by user
export const getCategories = async (req: Request, res: Response) => {
  try {
    const userId = typeof req.query.userId === "string" ? req.query.userId : undefined;

    const categories = await prisma.category.findMany({
      where: userId ? { userId } : {},
      orderBy: { name: "asc" },
    });

    return res.json(categories);
  } catch {
    return res.status(500).json({ message: "Error listing categories" });
  }
};

// Find a category by ID
export const getCategory = async (req: Request, res: Response) => {
  try {
    const category = await prisma.category.findUnique({ where: { id: req.params.id as string } });

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    return res.json(category);
  } catch {
    return res.status(500).json({ message: "Error retrieving category" });
  }
};

// Create a category and map common foreign-key and uniqueness errors
export const createCategory = async (req: Request, res: Response) => {
  try {
    const category = await prisma.category.create({ data: req.body });

    return res.status(201).json(category);
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error) {
      if (error.code === "P2003") {
        return res.status(404).json({ message: "User not found" });
      }

      if (error.code === "P2002") {
        return res.status(409).json({ message: "A category with this name and type already exists" });
      }
    }

    return res.status(500).json({ message: "Error creating category" });
  }
};

// Update a category and report duplicate names for the same user and type
export const updateCategory = async (req: Request, res: Response) => {
  try {
    const category = await prisma.category.update({
      where: { id: req.params.id as string },
      data: req.body,
    });

    return res.json(category);
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error) {
      if (error.code === "P2025") {
        return res.status(404).json({ message: "Category not found" });
      }

      if (error.code === "P2002") {
        return res.status(409).json({ message: "A category with this name and type already exists" });
      }
    }

    return res.status(500).json({ message: "Error updating category" });
  }
};

// Delete a category unless transactions still reference it
export const deleteCategory = async (req: Request, res: Response) => {
  try {
    await prisma.category.delete({ where: { id: req.params.id as string } });

    return res.status(204).send();
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error) {
      if (error.code === "P2025") {
        return res.status(404).json({ message: "Category not found" });
      }

      if (error.code === "P2003") {
        return res.status(409).json({ message: "Category is in use" });
      }
    }

    return res.status(500).json({ message: "Error deleting category" });
  }
};
