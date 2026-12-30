# NOIRÉ — Restaurant website

Static HTML/CSS/JavaScript frontend connected to Supabase. No Node build step is required.

## Live backend
- Supabase project: `NOIRE-Restaurant`
- Project ref: `fgdwtrqiegqjlcughwvh`
- Region: `eu-central-1`
- Tables: `categories`, `dishes`, `reservations`, `orders`, `order_items`, `admin_users`
- RLS is enabled on all public tables.
- Public menu reads only available dishes and active categories.
- Public visitors can submit reservation requests; only admins can read/manage them.
- Orders are submitted through the `create-order` Edge Function. The server re-reads current dish prices and calculates totals; the browser does not set the authoritative total.
- Admin sign-in uses Supabase Auth and an allow-list in `public.admin_users`.

## First admin setup (required once)
1. Open the Supabase project dashboard for `NOIRE-Restaurant`.
2. Go to **Authentication → Users** and create the first admin user with an email and password you control.
3. Copy the new Auth user's UUID.
4. Open **SQL Editor** and run `admin/supabase/first_admin.sql` after replacing `PASTE_AUTH_USER_UUID_HERE` with that UUID.
5. Open `/admin/login/` on the deployed website and sign in with that user's credentials.

No admin account or password was created automatically. Do not put a `service_role` or secret key in frontend files. `assets/js/supabase.js` contains only the public publishable key; RLS is the authorization boundary.

## Deployment
Upload the project files to your static hosting provider while preserving the folder structure. Keep `admin/` and `assets/` at the site root as included here. The deployed Edge Function is named `create-order`.

## Important production notes
- Configure your real website domain in Supabase Auth URL Configuration before using admin sign-in.
- The order endpoint is public because customers do not sign in. Before a high-traffic production launch, add CAPTCHA/rate limiting and operational monitoring to reduce automated spam.
- Configure an email/SMS workflow for reservation and order notifications if you want staff/customer notifications; the current setup stores records and displays them in the admin panel.
- Payment processing is not configured; orders are requests for confirmation, not online payments.
- Dish image URLs can be managed in the admin form. A dedicated Storage upload UI is not included yet.

## Main pages
- `index.html` — home
- `menu.html` — database-backed menu
- `reservation.html` — reservation request form
- `cart.html` — order submission
- `/admin/login/` — secure admin login
- `/admin/` — admin dashboard

## Frontend notes
- The fallback menu data is for display only. Checkout requires real UUID dish records from Supabase and the deployed `create-order` Edge Function.
- Do not run the schema documentation against the live database without reviewing the existing migrations and policies.


## Clean admin URLs
- `/admin/` — dashboard
- `/admin/dishes/` — dishes
- `/admin/categories/` — categories
- `/admin/reservations/` — reservations
- `/admin/orders/` — orders
- `/admin/login/` — admin login

Admin navigation and authentication redirects use these extensionless routes. The original `.html` files remain available for compatibility.
