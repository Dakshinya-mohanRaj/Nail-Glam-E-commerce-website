# Nail Glam — order alert setup

When an order is placed (COD or paid online), the site calls
`/api/order-alert`. Pick one or both channels and add the env vars in
Vercel → Project → Settings → Environment Variables, then redeploy.
Until then alerts are a harmless no-op and orders work as before.
Never share tokens/keys in chat or code.

## Option A: Telegram (free, instant, recommended)
1. In Telegram, message **@BotFather** → `/newbot` → name it e.g.
   "Nail Glam Orders". Copy the **bot token**.
2. Send any message to your new bot (so it can message you back).
3. Open `https://api.telegram.org/bot<YOUR_TOKEN>/getUpdates` in a browser
   and find `"chat":{"id":123456789}` — that number is your chat id.
4. In Vercel add:
   - `TELEGRAM_BOT_TOKEN` = bot token
   - `TELEGRAM_CHAT_ID` = chat id number
5. Redeploy, place a test COD order, and check Telegram.

## Option B: Email via Resend (free tier)
1. Sign up at https://resend.com and create an API key.
2. In Vercel add:
   - `RESEND_API_KEY` = API key
   - `ORDER_ALERT_EMAIL` = the email that should receive alerts
   - Optional `ORDER_ALERT_FROM` once a sending domain is verified
     (default uses Resend's onboarding sender, which can only email
     the Resend account owner's address).
3. Redeploy and place a test COD order.

## Alert contents
Items, catalog-computed total, payment method/status, customer name,
phone, and address — enough to call/WhatsApp the customer to confirm
a COD order before dispatch.
