import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import {
  consignments,
  consignmentStatusUpdates,
  consignmentMedia,
  consignmentStatusEnum,
  serviceTypeEnum,
  mediaTypeEnum,
} from "../db/schema";
import { asc, desc, eq, and } from "drizzle-orm";
import { nanoid } from "nanoid";

export const consignmentRouter = createRouter({
  create: publicQuery
    .input(
      z.object({
        origin: z.string().min(1),
        destination: z.string().min(1),
        weight: z.string().min(1),
        serviceType: z.enum(serviceTypeEnum),
        customerName: z.string().min(1),
        customerEmail: z.preprocess(val => typeof val === 'string' && val.trim() === '' ? undefined : val, z.string().email().optional()),
        customerPhone: z.preprocess(val => typeof val === 'string' && val.trim() === '' ? undefined : val, z.string().optional()),
        dimensions: z.string().optional(),
        specialInstructions: z.string().optional(),
        trackingCode: z.string().optional(),
        shipmentDate: z.string().optional(),
        receivingDate: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      console.log("Creating consignment with input:", input);
      const db = getDb();
      const trackingCode = input.trackingCode || nanoid(12).toUpperCase();
      console.log("Generated tracking code:", trackingCode);

      try {
        const insertValues = {
          trackingCode,
          origin: input.origin,
          destination: input.destination,
          weight: input.weight,
          dimensions: input.dimensions ?? null,
          serviceType: input.serviceType,
          customerName: input.customerName,
          customerEmail: input.customerEmail?.trim() ? input.customerEmail : null,
          customerPhone: input.customerPhone?.trim() ? input.customerPhone : null,
          specialInstructions: input.specialInstructions ?? null,
          shipmentDate: (input.shipmentDate && input.shipmentDate.trim()) ? new Date(input.shipmentDate) : null,
          receivingDate: (input.receivingDate && input.receivingDate.trim())
            ? new Date(input.receivingDate)
            : null,
          status: "PICKUP_SCHEDULED",
        };
        console.log("Insert values:", insertValues);
        
        const [insertedConsignment] = await db
          .insert(consignments)
          .values(insertValues)
          .returning();
        console.log("Inserted consignment:", insertedConsignment);

        await db.insert(consignmentStatusUpdates).values({
          consignmentId: insertedConsignment.id,
          status: "PICKUP_SCHEDULED",
          location: input.origin,
          description: "Consignment created and registered",
        });

        const shareableLink = `${process.env.BASE_URL ?? ''}/track/${trackingCode}`;
        return { id: insertedConsignment.id, trackingCode, success: true, shareableLink };
      } catch (err: any) {
        console.error("Error inserting consignment:", err);
        console.error("Error details:", err.message, err.stack);
        throw new Error(`Failed to create consignment: ${err.message}`);
      }
    }),

  update: publicQuery
    .input(
      z.object({
        id: z.number(),
        trackingCode: z.string().optional(),
        origin: z.string().optional(),
        destination: z.string().optional(),
        weight: z.string().optional(),
        serviceType: z.enum(serviceTypeEnum).optional(),
        customerName: z.string().optional(),
        customerEmail: z.preprocess(val => typeof val === 'string' && val.trim() === '' ? undefined : val, z.string().email().optional()),
        customerPhone: z.preprocess(val => typeof val === 'string' && val.trim() === '' ? undefined : val, z.string().optional()),
        dimensions: z.string().optional(),
        specialInstructions: z.string().optional(),
        shipmentDate: z.string().optional(),
        receivingDate: z.string().optional(),
        status: z.enum(consignmentStatusEnum).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const updateData: any = {};

      // Only include fields that are provided
      if (input.trackingCode !== undefined)
        updateData.trackingCode = input.trackingCode;
      if (input.origin !== undefined) updateData.origin = input.origin;
      if (input.destination !== undefined)
        updateData.destination = input.destination;
      if (input.weight !== undefined) updateData.weight = input.weight;
      if (input.serviceType !== undefined)
        updateData.serviceType = input.serviceType;
      if (input.customerName !== undefined)
        updateData.customerName = input.customerName;
        if (input.customerEmail !== undefined) updateData.customerEmail = input.customerEmail?.trim() ? input.customerEmail : null;
        if (input.customerPhone !== undefined) updateData.customerPhone = input.customerPhone?.trim() ? input.customerPhone : null;
      if (input.dimensions !== undefined)
        updateData.dimensions = input.dimensions;
      if (input.specialInstructions !== undefined)
        updateData.specialInstructions = input.specialInstructions;
      if (input.shipmentDate !== undefined)
        updateData.shipmentDate = (input.shipmentDate && input.shipmentDate.trim())
          ? new Date(input.shipmentDate)
          : null;
      if (input.receivingDate !== undefined)
        updateData.receivingDate = (input.receivingDate && input.receivingDate.trim())
          ? new Date(input.receivingDate)
          : null;
      if (input.status !== undefined) updateData.status = input.status;

      const [updatedConsignment] = await db
        .update(consignments)
        .set(updateData)
        .where(eq(consignments.id, input.id))
        .returning();

      // If status changed, add status update
      if (input.status !== undefined && input.status !== updatedConsignment.status) {
        await db.insert(consignmentStatusUpdates).values({
          consignmentId: updatedConsignment.id,
          status: input.status,
        });
      }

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
      const media = await db
        .select()
        .from(consignmentMedia)
        .where(and(
          eq(consignmentMedia.consignmentId, input.id),
          eq(consignmentMedia.isVisible, true)
        ))
        .orderBy(asc(consignmentMedia.createdAt));
      return { consignment, updates, media };
    }),

  updateStatus: publicQuery
    .input(
      z.object({
        id: z.number(),
        status: z.enum(consignmentStatusEnum),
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
      const media = await db
        .select()
        .from(consignmentMedia)
        .where(and(
          eq(consignmentMedia.consignmentId, consignment.id),
          eq(consignmentMedia.isVisible, true)
        ))
        .orderBy(asc(consignmentMedia.createdAt));
      return { consignment, updates, media };
    }),

  uploadMedia: publicQuery
    .input(
      z.object({
        consignmentId: z.number(),
        url: z.string().min(1),
        mediaType: z.enum(mediaTypeEnum),
        caption: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const [insertedMedia] = await db
        .insert(consignmentMedia)
        .values({
          consignmentId: input.consignmentId,
          url: input.url,
          mediaType: input.mediaType,
          caption: input.caption ?? null,
        })
        .returning();

      return { success: true, media: insertedMedia };
    }),

  updateMedia: publicQuery
    .input(
      z.object({
        id: z.number(),
        caption: z.string().optional(),
        isVisible: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const updateData: any = {};
      if (input.caption !== undefined) updateData.caption = input.caption;
      if (input.isVisible !== undefined) updateData.isVisible = input.isVisible;

      const [updatedMedia] = await db
        .update(consignmentMedia)
        .set(updateData)
        .where(eq(consignmentMedia.id, input.id))
        .returning();

      return { success: true, media: updatedMedia };
    }),

  deleteMedia: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db
        .delete(consignmentMedia)
        .where(eq(consignmentMedia.id, input.id));
      return { success: true };
    }),
});
