import { authRouter } from "./auth-router";
import { shippingQuoteRouter } from "./shipping-quote-router";
import { consignmentRouter } from "./consignment-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  shippingQuote: shippingQuoteRouter,
  consignment: consignmentRouter,
});

export type AppRouter = typeof appRouter;
