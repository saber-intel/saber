import { VercelRequest, VercelResponse } from "@vercel/node";
import app from "../src/app";

export default (req: VercelRequest, res: VercelResponse) => {
  // Support both /health and /api/health after the catch-all rewrite.
  if (req.url?.startsWith("/api")) {
    req.url = req.url.replace(/^\/api/, "") || "/";
  }
  return app(req, res);
};
