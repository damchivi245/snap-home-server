// controllers/tenant.controller.ts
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
      return errorResponse(res, "Tenant not found", 404);
    }

    successResponse(res, tenant, "Get tenant successfully");
  } catch (error) {
    errorResponse(res, "Error retrieving tenant");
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
      return errorResponse(res, "Tenant already exists", 409);
    }

    const newTenant = await prisma.tenant.create({
      data: { cognitoId, name, email, phoneNumber },
    });

    successResponse(res, newTenant, "Tenant created successfully");
  } catch (error) {
    errorResponse(res, "Error creating tenant");
  }
};
