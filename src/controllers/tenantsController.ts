import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { successResponse, errorResponse } from "../utils/response";

const prisma = new PrismaClient();

export const getTenant = async (req: Request, res: Response): Promise<void> => {
  try {
    const { cognitoId } = req.params;
    const tenant = await prisma.tenant.findUnique({
      where: { cognitoId },
      include: { favorites: true },
    });

    if (!tenant) {
      res.status(404).json({ message: "Tenant not found" });
      return;
    }

    res.status(200).json(tenant);
  } catch (error) {
    res.status(500).json({ message: "Error retrieving tenant" });
  }
};

export const createTenant = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { cognitoId, name, email, phoneNumber } = req.body;

    const existing = await prisma.tenant.findUnique({ where: { cognitoId } });
    if (existing) {
      res
        .status(409)
        .json({ success: false, message: "Tenant already exists" });
      return;
    }

    const newTenant = await prisma.tenant.create({
      data: { cognitoId, name, email, phoneNumber },
    });

    res.status(201).json({
      success: true,
      message: "Tenant created successfully",
      data: newTenant,
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: `Error creating tenant: ${error}` });
  }
};

export const updateTenant = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { cognitoId } = req.params;
    const { name, email, phoneNumber } = req.body;

    const existing = await prisma.tenant.findUnique({ where: { cognitoId } });
    if (!existing) {
      res.status(404).json({ success: false, message: "Tenant not found" });
      return;
    }

    const updatedTenant = await prisma.tenant.update({
      where: { cognitoId },
      data: { name, email, phoneNumber },
    });

    res.status(200).json({
      success: true,
      message: "Tenant updated successfully",
      data: updatedTenant,
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: `Error updating tenant: ${error}` });
  }
};
