import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { HttpBindings } from "@hono/node-server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "./router";
import { createContext } from "./context";
import { env } from "./lib/env";
import { createOAuthCallbackHandler } from "./kimi/auth";
import { Paths } from "../contracts/constants";
import { validateFile } from "./lib/file";
import { uploadFileToS3 } from "./lib/s3";
import { nanoid } from "nanoid";
import superjson from "superjson";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.resolve(__dirname, "../public/uploads");

// Ensure uploads directory exists
async function ensureUploadsDir() {
  try {
    await fs.access(UPLOADS_DIR);
  } catch {
    await fs.mkdir(UPLOADS_DIR, { recursive: true });
  }
}

const app = new Hono<{ Bindings: HttpBindings }>();

app.use(bodyLimit({ maxSize: 50 * 1024 * 1024 }));
app.get(Paths.oauthCallback, createOAuthCallbackHandler());
app.get("/api/ping", (c) => c.json({ message: "pong", ts: Date.now() }));

// Check if S3 is configured
const isS3Configured = env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY && env.AWS_S3_BUCKET;

// File upload endpoint
app.post("/api/upload", async (c) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get("file") as File | null;
    
    if (!file) {
      return c.json({ error: "No file provided" }, 400);
    }

    const validation = validateFile(file);
    if (!validation.valid) {
      return c.json({ error: validation.error }, 400);
    }

    let url: string;
    if (isS3Configured) {
      const key = `consignments/${nanoid()}/${file.name}`;
      const result = await uploadFileToS3(file, key);
      url = result.url;
    } else {
      // Local upload fallback
      await ensureUploadsDir();
      const uniqueId = nanoid();
      const ext = path.extname(file.name) || (validation.mediaType === "IMAGE" ? ".jpg" : ".mp4");
      const filename = `${uniqueId}${ext}`;
      const filepath = path.join(UPLOADS_DIR, filename);
      
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      await fs.writeFile(filepath, buffer);
      
      url = `/uploads/${filename}`;
    }

    return c.json({ url, mediaType: validation.mediaType, success: true });
  } catch (err) {
    console.error("Upload error details:", err);
    const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
    return c.json({ error: `Failed to upload file: ${errorMessage}` }, 500);
  }
});

app.use("/api/trpc/*", async (c) => {
  try {
    const response = await fetchRequestHandler({
      endpoint: "/api/trpc",
      req: c.req.raw,
      router: appRouter,
      createContext,
      onError(opts) {
        const { error, type, path, input, ctx, req } = opts;
        console.error("tRPC Error:", {
          message: error.message,
          code: error.code,
          type,
          path,
          input,
        });
      },
    });
    return response;
  } catch (err) {
    console.error("tRPC handler crashed:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
});
app.all("/api/*", (c) => c.json({ error: "Not Found" }, 404));

export default app;

// Server start block removed; dev server handles serving.
