// GET    /api/admin/orders             -> latest 100 orders (admin session required)
// POST   /api/admin/orders {id,status} -> update one order's status
// DELETE /api/admin/orders {id}        -> permanently delete one order (test/duplicate orders only)
// CSRF: SameSite=Strict cookie + required custom header "x-admin-request".
import { json, isAdmin } from "../_session";

interface Env {
  DB: D1Database;
  SESSION_SECRET: string;
}

const ALLOWED = new Set(["received", "preparing", "shipped", "delivered"]);

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await isAdmin(request, env.SESSION_SECRET))) return json({ ok: false }, 401);
  const rows: any = await env.DB.prepare(
    "SELECT id, created_at, customer_name, phone, governorate, items_json, total_egp, status, tracking_token FROM orders ORDER BY created_at DESC LIMIT 100"
  ).all();
  return json({ ok: true, orders: (rows && rows.results) || [] });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (request.headers.get("x-admin-request") !== "1") return json({ ok: false }, 403);
  if (!(await isAdmin(request, env.SESSION_SECRET))) return json({ ok: false }, 401);
  let data: any;
  try { data = await request.json(); } catch { return json({ ok: false }, 400); }
  const id = String((data && data.id) || "").slice(0, 40);
  const status = String((data && data.status) || "");
  if (!id || !ALLOWED.has(status)) return json({ ok: false, error: "bad input" }, 400);
  const res: any = await env.DB.prepare("UPDATE orders SET status = ? WHERE id = ?").bind(status, id).run();
  if (!res || res.success !== true) return json({ ok: false, error: "storage error" }, 500);
  if (Number(res.meta && res.meta.changes) === 0) return json({ ok: false, error: "unknown order" }, 404);
  return json({ ok: true });
};

export const onRequestDelete: PagesFunction<Env> = async ({ request, env }) => {
  if (request.headers.get("x-admin-request") !== "1") return json({ ok: false }, 403);
  if (!(await isAdmin(request, env.SESSION_SECRET))) return json({ ok: false }, 401);
  let data: any;
  try { data = await request.json(); } catch { return json({ ok: false }, 400); }
  const id = String((data && data.id) || "").slice(0, 40);
  if (!id) return json({ ok: false, error: "bad input" }, 400);
  const res: any = await env.DB.prepare("DELETE FROM orders WHERE id = ?").bind(id).run();
  if (!res || res.success !== true) return json({ ok: false, error: "storage error" }, 500);
  if (Number(res.meta && res.meta.changes) === 0) return json({ ok: false, error: "unknown order" }, 404);
  return json({ ok: true });
};
