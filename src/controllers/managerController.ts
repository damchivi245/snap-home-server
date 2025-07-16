import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { wktToGeoJSON } from "@terraformer/wkt";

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
      res.status(404).json({ success: false, message: "Manager not found" });
      return;
    }

    res.status(200).json(manager);
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: `Error retrieving manager: ${error}` });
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
      res
        .status(409)
        .json({ success: false, message: "Manager already exists" });
      return;
    }

    const newManager = await prisma.manager.create({
      data: { cognitoId, name, email, phoneNumber },
    });

    res.status(201).json({
      success: true,
      message: "Manager created successfully",
      data: newManager,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error creating manager" });
  }
};

export const updateManager = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { cognitoId } = req.params;
    const { name, email, phoneNumber } = req.body;

    const existing = await prisma.manager.findUnique({ where: { cognitoId } });
    if (!existing) {
      res.status(404).json({ success: false, message: "Manager not found" });
      return;
    }

    const updatedManager = await prisma.manager.update({
      where: { cognitoId },
      data: { name, email, phoneNumber },
    });

    res.status(200).json({
      success: true,
      message: "Manager updated successfully",
      data: updatedManager,
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: `Error updating manager: ${error}` });
  }
};

export const getManagerProperties = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { cognitoId } = req.params;

    const properties = await prisma.property.findMany({
      where: { managerCognitoId: cognitoId },
      include: {
        location: true,
      },
    });

    const propertiesWithFormattedLocation = await Promise.all(
      properties.map(async (property) => {
        const coordinates: { coordinates: string }[] =
          await prisma.$queryRaw`SELECT ST_asText(coordinates) as coordinates from "Location" where id = ${property.location.id}`;

        const geoJSON: any = wktToGeoJSON(coordinates[0]?.coordinates || "");
        const longitude = geoJSON.coordinates[0];
        const latitude = geoJSON.coordinates[1];

        return {
          ...property,
          location: {
            ...property.location,
            coordinates: {
              longitude,
              latitude,
            },
          },
        };
      })
    );

    res.json(propertiesWithFormattedLocation);
  } catch (err: any) {
    res
      .status(500)
      .json({ message: `Error retrieving manager properties: ${err.message}` });
  }
};
