// Personal, no-login mode. Best-effort per-instance limiter for a private deployment.
const buckets = new Map();
export function checkLimit(req, kind, limit) {
  const forwarded = req.headers["x-forwarded-for"] || req.headers["x-real-ip"] || "unknown";
  const ip = String(forwarded).split(",")[0].trim().slice(0, 80);
  const key = `${ip}:${kind}`;
  const now = Date.now();
  const windowMs = 24 * 60 * 60 * 1000;
  const current = buckets.get(key);
  if (!current || now - current.start >= windowMs) {
    buckets.set(key, { start: now, count: 1 });
  } else {
    current.count += 1;
    if (current.count > limit) throw Object.assign(new Error(`Batas sementara ${kind === "image" ? "ilustrasi" : "pembuatan LKPD"} tercapai. Coba lagi setelah 24 jam.`), { status: 429 });
  }
  // Prevent unbounded growth in a warm server instance.
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (now - v.start >= windowMs) buckets.delete(k);
  }
}
export function send(res, status, body) { res.status(status).json(body); }
export function fail(res, e) { send(res, e.status || 500, { error: e.message || "Terjadi kesalahan pada server." }); }
