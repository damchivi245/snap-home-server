// controllers/tenant.controller.ts
import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { successResponse, errorResponse } from "../utils/response";

const prisma = new PrismaClient();

export const getManager = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { cognitoId } = req.params;
    const manager = await prisma.manager.findUnique({
      where: { cognitoId },
    });

    if (!manager) {
      return errorResponse(res, "Manager not found", 404);
    }

    successResponse(res, manager, "Get manager successfully");
  } catch (error) {
    errorResponse(res, "Error retrieving manager");
  }
};

export const createManager = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { cognitoId, name, email, phoneNumber } = req.body;

    const existing = await prisma.manager.findUnique({ where: { cognitoId } });
    if (existing) {
      return errorResponse(res, "Manager already exists", 409);
    }

    const newManager = await prisma.manager.create({
      data: { cognitoId, name, email, phoneNumber },
    });

    successResponse(res, newManager, "Manager created successfully");
  } catch (error) {
    errorResponse(res, "Error creating manager");
  }
};
