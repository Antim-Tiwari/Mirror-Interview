import { supabase, createUserSupabaseClient } from "../config/supabase.js";

/**
 * Verifies the Supabase JWT from the Authorization: Bearer <token> header
 * and attaches the authenticated user to req.user and a user-scoped client to req.supabase.
 */
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Missing or invalid authorization header" });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({ error: "Access token is required" });
    }

    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data?.user) {
      return res.status(401).json({ error: "Invalid or expired access token" });
    }

    req.user = data.user;
    req.supabase = createUserSupabaseClient(token);
    return next();
  } catch (err) {
    console.error("Auth middleware error:", err);
    return res.status(500).json({ error: "Authentication verification failed" });
  }
}
