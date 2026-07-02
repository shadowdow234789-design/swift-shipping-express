import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { quoteRequests } from "../db/schema";

export const shippingQuoteRouter = createRouter({
  create: publicQuery
    .input(
      z.object({
        origin: z.string().min(1),
        destination: z.string().min(1),
        weight: z.string().min(1),
        serviceType: z.string().min(1),
        serviceId: z.string().optional(),
        fullName: z.string().min(1),
        email: z.string().email(),
        message: z.string().optional(),
        userId: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const [insertedQuote] = await db.insert(quoteRequests).values({
        userId: input.userId ?? null,
        shipmentType: input.serviceType, // map serviceType to shipmentType (matches schema.ts)
        origin: input.origin,
        destination: input.destination,
        weight: input.weight,
        description: input.message ?? null,
        customerName: input.fullName,
        customerEmail: input.email,
      }).returning();
      return { id: insertedQuote.id, success: true };
    }),
});
