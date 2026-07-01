import app from "../../api/boot";
import type { Handler } from "@netlify/functions";

const handler: Handler = async (event, context) => {
  // Convert Netlify event to Web API Request
  const url = new URL(event.rawUrl);
  
  const headers = new Headers();
  Object.entries(event.headers || {}).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach(v => headers.append(key, v));
    } else if (value) {
      headers.set(key, value);
    }
  });

  const requestInit: RequestInit = {
    method: event.httpMethod,
    headers,
  };

  if (event.body) {
    requestInit.body = event.isBase64Encoded
      ? Buffer.from(event.body, "base64")
      : event.body;
  }

  // Pass the request to Hono app
  const response = await app.fetch(new Request(url.toString(), requestInit), {
    event,
    context,
  });

  // Convert Hono's Response to Netlify response
  const netlifyHeaders: Record<string, string> = {};
  response.headers.forEach((value, key) => {
    netlifyHeaders[key] = value;
  });

  let body: string;
  let isBase64Encoded = false;
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json") || contentType.includes("text/")) {
    body = await response.text();
  } else {
    // Handle binary content
    const buffer = Buffer.from(await response.arrayBuffer());
    body = buffer.toString("base64");
    isBase64Encoded = true;
  }

  return {
    statusCode: response.status,
    headers: netlifyHeaders,
    body,
    isBase64Encoded,
  };
};

export default handler;
export { handler };
