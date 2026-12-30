// Sends the store owner an alert when an order is placed.
// Supports Telegram (free, instant) and/or email via Resend.
// Configure in Vercel env vars — see ORDER_ALERT_SETUP.md.
// With nothing configured this is a harmless no-op.
const products = require("../products-data.js");

function clean(value, max) {
  return String(value || "").slice(0, max);
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const body = req.body || {};
  const items = Array.isArray(body.items) ? body.items : [];

  // Recompute the total from the catalog; ignore browser-sent prices.
  let total = 0;
  const lines = [];
  for (const item of items) {
    const product = products.find(p => p.name === item.name);
    if (!product) return res.status(400).json({ error: "Unknown product." });
    const qty = Math.min(20, Math.max(1, Number(item.qty) || 1));
    total += product.price * qty;
    lines.push("• " + product.name + " x" + qty + " — ₹" + product.price * qty);
  }
  if (!lines.length) return res.status(400).json({ error: "Empty order." });

  const name = clean(body.customerName, 80);
  const phone = clean(body.phone, 15);
  const address = clean(body.address, 300);
  const method = clean(body.paymentMethod, 30);
  const paymentStatus = clean(body.paymentStatus, 30);
  if (!name || !/^[0-9]{10}$/.test(phone)) {
    return res.status(400).json({ error: "Invalid customer details." });
  }

  const text = [
    "💅 New Nail Glam order!",
    "",
    ...lines,
    "",
    "Total: ₹" + total,
    "Payment: " + method + (paymentStatus ? " (" + paymentStatus + ")" : ""),
    "Customer: " + name,
    "Phone: " + phone,
    "Address: " + address,
    "",
    method === "COD" ? "Call/WhatsApp the customer to confirm before dispatch." : "Check the admin page for details."
  ].join("\n");

  const sent = [];

  // Telegram
  const tgToken = process.env.TELEGRAM_BOT_TOKEN;
  const tgChat = process.env.TELEGRAM_CHAT_ID;
  if (tgToken && tgChat) {
    try {
      const r = await fetch("https://api.telegram.org/bot" + tgToken + "/sendMessage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: tgChat, text })
      });
      if (r.ok) sent.push("telegram");
      else console.error("Telegram alert failed:", await r.text());
    } catch (e) { console.error("Telegram alert error:", e); }
  }

  // Email via Resend
  const resendKey = process.env.RESEND_API_KEY;
  const alertEmail = process.env.ORDER_ALERT_EMAIL;
  if (resendKey && alertEmail) {
    try {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + resendKey
        },
        body: JSON.stringify({
          from: process.env.ORDER_ALERT_FROM || "Nail Glam <onboarding@resend.dev>",
          to: [alertEmail],
          subject: "💅 New Nail Glam order — ₹" + total + " (" + method + ")",
          text
        })
      });
      if (r.ok) sent.push("email");
      else console.error("Email alert failed:", await r.text());
    } catch (e) { console.error("Email alert error:", e); }
  }

  return res.status(200).json({ sent });
};
