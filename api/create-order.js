// Creates a Razorpay order. Amount is computed here from the catalog,
// never trusted from the browser. Secret key stays in Vercel env vars.
const products = require("../products-data.js");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return res.status(503).json({ error: "Online payment is not configured yet." });
  }

  const items = Array.isArray(req.body && req.body.items) ? req.body.items : [];
  let total = 0;
  const lines = [];
  for (const item of items) {
    const product = products.find(p => p.name === item.name);
    if (!product) return res.status(400).json({ error: "Unknown product: " + item.name });
    const qty = Math.min(20, Math.max(1, Number(item.qty) || 1));
    total += product.price * qty;
    lines.push(product.name + " x" + qty);
  }
  if (!lines.length || total <= 0) return res.status(400).json({ error: "Cart is empty." });

  try {
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Basic " + Buffer.from(keyId + ":" + keySecret).toString("base64")
      },
      body: JSON.stringify({
        amount: total * 100, // paise
        currency: "INR",
        receipt: "nailglam_" + Date.now(),
        notes: { items: lines.join(", ").slice(0, 250) }
      })
    });
    const order = await response.json();
    if (!response.ok) {
      console.error("Razorpay order failed:", order);
      return res.status(502).json({ error: "Could not start online payment. Please try COD." });
    }
    return res.status(200).json({
      keyId, orderId: order.id, amount: order.amount, currency: order.currency, total
    });
  } catch (err) {
    console.error("Razorpay order error:", err);
    return res.status(502).json({ error: "Could not start online payment. Please try COD." });
  }
};
