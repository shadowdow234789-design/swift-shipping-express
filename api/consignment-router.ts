import { z } from "zod";
import { createRouter, publicQuery, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { consignments, consignmentStatusUpdates } from "@db/schema";
import { asc, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";

export const consignmentRouter = createRouter({
  create: publicQuery
    .input(
      z.object({
        origin: z.string().min(1),
        destination: z.string().min(1),
        weight: z.string().min(1),
        serviceType: z.enum([
          "OCEAN_FREIGHT",
          "AIR_FREIGHT",
          "GROUND_TRANSPORT",
          "WAREHOUSING",
          "CUSTOMS_BROKERAGE",
          "EXPRESS_COURIER",
        ]),
        customerName: z.string().min(1),
        customerEmail: z.string().email().optional(),
        customerPhone: z.string().optional(),
        dimensions: z.string().optional(),
        specialInstructions: z.string().optional(),
        trackingCode: z.string().optional(),
        shipmentDate: z.string().optional(),
        receivingDate: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const trackingCode = input.trackingCode || nanoid(12).toUpperCase();
      
      const [insertedConsignment] = await db
        .insert(consignments)
        .values({
          trackingCode,
          origin: input.origin,
          destination: input.destination,
          weight: input.weight,
          dimensions: input.dimensions ?? null,
          serviceType: input.serviceType,
          customerName: input.customerName,
          customerEmail: input.customerEmail ?? null,
          customerPhone: input.customerPhone ?? null,
          specialInstructions: input.specialInstructions ?? null,
          shipmentDate: input.shipmentDate ? new Date(input.shipmentDate) : null,
          receivingDate: input.receivingDate ? new Date(input.receivingDate) : null,
          status: "PICKUP_SCHEDULED",
        })
        .returning();

      await db.insert(consignmentStatusUpdates).values({
        consignmentId: insertedConsignment.id,
        status: "PICKUP_SCHEDULED",
        location: input.origin,
        description: "Consignment created and registered",
      });

      return { id: insertedConsignment.id, trackingCode, success: true };
    }),

  update: publicQuery
    .input(
      z.object({
        id: z.number(),
        trackingCode: z.string().optional(),
        origin: z.string().optional(),
        destination: z.string().optional(),
        weight: z.string().optional(),
        serviceType: z.enum([
          "OCEAN_FREIGHT",
          "AIR_FREIGHT",
          "GROUND_TRANSPORT",
          "WAREHOUSING",
          "CUSTOMS_BROKERAGE",
          "EXPRESS_COURIER",
        ]).optional(),
        customerName: z.string().optional(),
        customerEmail: z.string().email().optional(),
        customerPhone: z.string().optional(),
        dimensions: z.string().optional(),
        specialInstructions: z.string().optional(),
        shipmentDate: z.string().optional(),
        receivingDate: z.string().optional(),
        status: z.enum([
          "PICKUP_SCHEDULED",
          "PICKED_UP",
          "IN_TRANSIT",
          "OUT_FOR_DELIVERY",
          "DELIVERED",
          "FAILED_ATTEMPT",
          "RETURNED",
          "CANCELED",
        ]).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const updateData: any = {};
      
      // Only include fields that are provided
      if (input.trackingCode !== undefined) updateData.trackingCode = input.trackingCode;
      if (input.origin !== undefined) updateData.origin = input.origin;
      if (input.destination !== undefined) updateData.destination = input.destination;
      if (input.weight !== undefined) updateData.weight = input.weight;
      if (input.serviceType !== undefined) updateData.serviceType = input.serviceType;
      if (input.customerName !== undefined) updateData.customerName = input.customerName;
      if (input.customerEmail !== undefined) updateData.customerEmail = input.customerEmail;
      if (input.customerPhone !== undefined) updateData.customerPhone = input.customerPhone;
      if (input.dimensions !== undefined) updateData.dimensions = input.dimensions;
      if (input.specialInstructions !== undefined) updateData.specialInstructions = input.specialInstructions;
      if (input.shipmentDate !== undefined) updateData.shipmentDate = input.shipmentDate ? new Date(input.shipmentDate) : null;
      if (input.receivingDate !== undefined) updateData.receivingDate = input.receivingDate ? new Date(input.receivingDate) : null;
      if (input.status !== undefined) updateData.status = input.status;
      
      const [updatedConsignment] = await db
        .update(consignments)
        .set(updateData)
        .where(eq(consignments.id, input.id))
        .returning();
      
      return { success: true, consignment: updatedConsignment };
    }),

  list: publicQuery.query(async () => {
    const db = getDb();
    const results = await db
      .select()
      .from(consignments)
      .orderBy(desc(consignments.createdAt));
    return results;
  }),

  get: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [consignment] = await db
        .select()
        .from(consignments)
        .where(eq(consignments.id, input.id));
      const updates = await db
        .select()
        .from(consignmentStatusUpdates)
        .where(eq(consignmentStatusUpdates.consignmentId, input.id))
        .orderBy(asc(consignmentStatusUpdates.createdAt));
      return { consignment, updates };
    }),

  updateStatus: publicQuery
    .input(
      z.object({
        id: z.number(),
        status: z.enum([
          "PICKUP_SCHEDULED",
          "PICKED_UP",
          "IN_TRANSIT",
          "OUT_FOR_DELIVERY",
          "DELIVERED",
          "FAILED_ATTEMPT",
          "RETURNED",
          "CANCELED",
        ]),
        location: z.string().optional(),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db
        .update(consignments)
        .set({ status: input.status })
        .where(eq(consignments.id, input.id));
      await db.insert(consignmentStatusUpdates).values({
        consignmentId: input.id,
        status: input.status,
        location: input.location ?? null,
        description: input.description ?? null,
      });
      return { success: true };
    }),

  track: publicQuery
    .input(z.object({ trackingCode: z.string().min(1) }))
    .query(async ({ input }) => {
      const db = getDb();
      const [consignment] = await db
        .select()
        .from(consignments)
        .where(eq(consignments.trackingCode, input.trackingCode));
      if (!consignment) {
        return null;
      }
      const updates = await db
        .select()
        .from(consignmentStatusUpdates)
        .where(eq(consignmentStatusUpdates.consignmentId, consignment.id))
        .orderBy(asc(consignmentStatusUpdates.createdAt));
      return { consignment, updates };
    }),
});
