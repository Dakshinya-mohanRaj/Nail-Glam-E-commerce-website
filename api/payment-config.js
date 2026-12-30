// Tells the checkout page whether online payment is configured.
// The key id is public; the secret never leaves the server.
module.exports = (req, res) => {
  const keyId = process.env.RAZORPAY_KEY_ID || "";
  const configured = Boolean(keyId && process.env.RAZORPAY_KEY_SECRET);
  res.status(200).json({ onlineEnabled: configured, keyId: configured ? keyId : null });
};
