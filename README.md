# Craveclub operating guide

## Local use

Open http://localhost:5180 while the launcher runs. Start-Craveclub.cmd starts both processes after a restart. Keep the window open. Use the Admin link at the top right. The old standalone Craveclub.html is an archived mockup without this API.

Use Node 22.20 or compatible newer Node with node:sqlite. From the repository root on a fresh machine run

    npm ci --prefix backend
    npm ci --prefix frontend
    npm run build --prefix frontend
    node start.mjs

The first startup generates backend/.env and backend/credentials.local. Move the password to a private password manager and remove the plaintext copy when saved. Check sharing and sync permissions for credentials, .env and local orders before using personal information. Never upload these files to Git or a public host. Create a different production login by running backend/setup.mjs from an empty private directory. It uses the current working directory. Store only ADMIN_USER and ADMIN_HASH on Render.

## Development

Edit products and prices in frontend/data.js. Keep product IDs stable because saved carts use them. To add a product, place a standalone photo under frontend/public/menu and append a catalog row like the example below with the next unused numeric ID. The menu builds category filters automatically. The first eight products appear initially, with the remainder under Show all. The original nine images use numbered tiles. New products use a direct image path in the final field. Redeploy both apps after catalog changes. Admin tracks ordered items and quantities. There is no stock editor. Existing orders retain their item prices. No additional delivery charge is configured. Set delivery rules before launch.

Example row for frontend/data.js (include a comma after the previous row)

    [9,'Lemon Loaf','Cakes',160,'1 slice','Lemon sponge with a light glaze.',null,'#ffdf7e','/menu/lemon-loaf.webp']

For live editing run node --env-file=.env server.mjs from backend and npm run dev from frontend. Use http://localhost:5173. Rebuild after edits for the launcher. For browser tests run node test-order.mjs inside frontend after building, with local Chrome, .env and credentials.local present. Tests use an isolated memory database. The configured app uses Supabase. Existing SQLite demo orders remain separate.

## Free-tier deployment

1. Push the project to a private Git repository after checking ignored files. Publish only frontend/dist as static files. Use Node 22.20 or newer compatible runtime for both builds.
2. The Supabase migration is already applied. Use the same backend configuration as the local project.
3. Create a Cloudflare Pages project from Git. Root directory frontend, build command npm run build, output dist. Note the exact HTTPS site origin. Set the API address in step 5.
4. Create a Render Node web service from the same repository. Leave the root at the repository root because the backend imports frontend/data.js. Build command npm ci --prefix backend. Start command node backend/server.mjs. Set NODE_ENV=production, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, CRAVECLUB_DB_TOKEN, ADMIN_USER, ADMIN_HASH and FRONTEND_ORIGIN. The origin is the exact HTTPS storefront address without a trailing slash. Test /api/health on the service. Do not put backend secrets in Pages.
5. In Cloudflare Pages set VITE_API_URL to the Render HTTPS origin without a trailing slash. Rebuild Pages. For a domain change update FRONTEND_ORIGIN too. Test sign-in, pickup, both delivery zones, order receipt and status changes with synthetic data before launch.
6. The storefront uses a static payment QR. Customers type the amount for a static QR. Confirm the actual credit, amount and reference in the merchant account before clicking Confirm payment. Never treat an entered ID as proof. Demo orders really are saved. Use separate test and production databases.

## Supabase and WhatsApp

The configured Supabase project stores orders in craveclub.orders. The local backend/.env contains SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and CRAVECLUB_DB_TOKEN. Copy these settings to Render alongside the owner settings. Keep the private token out of the browser, chat, logs and Git. Back up the token privately. The project-specific SQL migration is kept outside Git. Running setup.mjs alone on a new device configures local storage until you restore the Supabase settings.

From the backend directory run node --env-file=.env check-db.mjs to check the connection. The migration in backend/supabase.sql is already installed. To inspect the latest orders in Supabase SQL Editor run

    select ref, created at time zone 'Asia/Kolkata' as placed_ist,
           payload->>'name' as customer, payload->>'total' as rupees, status
    from craveclub.orders order by created desc limit 20;

Status 0 awaits payment verification, 1 is paid and 2 is done. The owner can draft WhatsApp messages from each order and press Send manually. No email is collected or sent.

Ordering is open around the clock. Pickup or dispatch is available 24 hours after the server records placement. The queue shows orders placed or due today in India time. Older pending orders remain in All orders.

Edit the sample codes and rewards in frontend/preorder.js and rebuild both services together. Minimums are inclusive and offers do not stack. Discounts only affect bakery items. New delivery orders include the signed delivery charge in the UPI total. Check the entire bank credit before confirming. Older orders keep separate delivery collection. No courier is booked automatically.

 The three-character prefix has two digits and one letter. The entire reference is unique, with up to 2,600 possible combinations for the same normalized name and phone suffix. Treat it as personal information. Legacy orders keep their previous display references.

## Security and operations

Owner credentials use scrypt with a random salt. Only orders go to SQL. Sessions expire after eight hours or a server restart. Tokens use sessionStorage. Do not load untrusted scripts on the site. The API uses parameterized SQL, server-side pricing, unique transaction references, login and order throttling, and ordered status transitions. Rate limits are in memory and reset on restart. Before public launch test proxy IP handling and configure edge abuse controls, HTTPS, a restrictive content security policy and monitoring. Consider MFA and HttpOnly sessions on a same-site domain for production.

Cart data stays in browser storage. Checkout drafts include personal details and the transaction reference. They expire on the next read after 24 hours of inactivity, and clear on successful submission or Forget checkout details. Browser data clearing, private mode, switching devices or blocked storage can prevent restoration. Publish a privacy notice, set an order deletion schedule and keep encrypted backups. Do not collect PINs, OTPs or banking passwords.

Owner data refreshes every 30 seconds while visible. Analysis includes pending orders. All timestamps display in India time. The dashboard fetches the entire history for a small shop. Add pagination and SQL aggregation as volume grows. Free service sleep can delay submission or login. Wait for the receipt. If disconnected, retry with the same details and reference without paying again.

## Provider references

- [Render Free](https://render.com/docs/free)
- [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/)
- [OWASP browser storage guidance](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html)




### Delivery pricing
Deploy the backend and frontend together. Use Start-Craveclub.cmd for connected checkout. Static preview alone has no pricing endpoint.
The default pickup is a township landmark near Lokhandwala Foundation School (https://mapcarta.com/N3153656804). Set PICKUP_COORDS privately on the backend as latitude,longitude for a precise origin. Keep credentials out of the frontend.
Mumbai checkout requires GEOAPIFY_API_KEY on the backend. The customer selects and confirms a delivery entrance on a Leaflet map using OpenStreetMap tiles. Street matches and PIN centres only position the map. The server signs the selected coordinates and scooter fare, and stores the point in payload.estimate.point. No PIN-only pricing is available. If routing fails, retry or change the pin. Outside Mumbai orders go through WhatsApp.
The starting tariff in backend/delivery.mjs is ₹2 plus ₹14/km. Add ₹25 up to 4.3 km based on the Sky City quote, tapering linearly to zero at 8.3 km. Round to the nearest rupee, add ₹5, then 20%, then round to the nearest rupee. Compare with actual bike receipts before launch. It assumes one bike load and does not verify weight or surge. Signed quotes last 24 hours. Set DELIVERY_SECRET privately for a stable signing key independent of ADMIN_HASH. Changing the active key invalidates pending quotes.
New orders store the delivery amount in payload.estimate.amount and the combined payment in payload.total. The dashboard derives delivery payment from the single order status. Legacy separate payment columns are for older orders.
