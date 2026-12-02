# Chai Green Stock — notes for Claude

Stock management web app for Chai Green (company-owned + franchised stores).
Static HTML/JS (no build) on Vercel + Supabase (database, auth, photo storage).
See README.md for features and setup, and docs/PROJECT-HISTORY.md for everything done so far
(menu costing document, supplier research, spreadsheet, open items).

## Current status
- Code complete and tested end-to-end (local PostgREST harness, 20 browser checks).
- Live on Vercel: https://chai-green-stock.vercel.app (project `chai-green-stock`,
  team `harperanddad-s-projects`, auto-deploys on push to `main`).
- Database: Supabase project `aamacfkbpigtolysxgym` ("chai-green-stock", London) in the
  user's Wizardtec Supabase organisation, created 31 Oct 2026 and reachable through the
  Supabase connector (apply_migration / execute_sql). The first database
  (`bysgrggktdjmwffupfjp`, separate Chai Green account) disappeared after being idle,
  so `api/keep-alive.js` runs daily from the Vercel cron to stop the free project pausing.
- Avoid UPDATE without WHERE and DROP in connector SQL: they trigger an approval box the
  user can't see. Large SQL already in the public repo can be loaded with
  `extensions.http_get('https://raw.githubusercontent.com/lifetold/chai-green-stock/<commit>/...')`.
- 184 products + September stock-take quantities + 16 suppliers reloaded 31 Oct 2026
  (prices are NOT kept in this public repo). Users must sign up again on the new
  database; the first sign-up becomes admin.
- Stores side (31 Oct 2026): daily/monthly safety checks with server-timed "rushed"
  flags, EHO read-only records, head-office overview, recipes, allergen chart, manual
  (supabase/seed-stores.sql has the starter content).
- SAMPLE DATA (31 Oct 2026): 7 test logins (test-*@example.com; the Sheffield two were renamed test-franchise-manager and test-franchise-staff on 17 Nov for franchisee testing, roles manager/staff/
  store_manager/store/inspector; password given to the user in chat, not stored here), 3 staff
  per store (PIN 1234), 14 days of check runs, 4 POs, 2 goods-ins, 24 dispatches/invoices,
  4 write-offs, a submitted weekly stock check. Every sample row id is in `sample.rows`; stock
  and invoice counter before seeding are in `sample.products_before`, `sample.batches_before`,
  `sample.settings_before`, so it can all be removed exactly when the user is ready to go live.
  Check history was topped up to 9 Nov and 5 sample shop orders added (also in `sample.rows`).
- Marketing (13 Nov 2026): marketing_campaigns / marketing_requests / marketing_images, private storage
  bucket `marketing`, RPCs place_marketing_request, marketing_email_payload, mark_marketing_emailed,
  open_marketing_requests; page js/pages/marketing.js; emails via api/marketing-email.js (Resend, uses the
  user's JWT, no service role). Automatic sending would need RESEND_API_KEY + a verified domain, but the user has NO access to DNS or the Google account, so the app falls back to opening the user's own email (mailto, BCC) pre-filled. Requests go to
  settings.marketing_email (social@chaigreen1823.com). Local test: scratchpad e2e/ (14 checks pass).
- Franchise prices (17 Nov 2026): franchise store_manager logins see our selling price to their store in Order
  stock (RPC store_price_list, no cost) and their own invoices on #/my-invoices (RLS "franchise manager own invoices",
  helper franchise_prices_visible()). Company stores, shop tablets and inspectors see no prices.
- Margins hidden (17 Nov 2026): store logins and inspectors cannot read `settings` or `stores` (policies now
  is_staff()); they use RPC company_details() and view stores_public (no margin_pct). Store-facing pages query
  stores_public; head-office pages still read stores.
- Help (25 Nov, reworked 2 Dec 2026): #/help shows only the signed-in job's instructions (admin can pick any job), from
  js/help-content.js; one PDF per job in help/guide-<role>.pdf, rebuilt with `node tools/build-help-pdfs.mjs` when the text changes.
- Job roles (2 Dec 2026): is_staff() = warehouse, head office and admin (admin/manager/staff) and guards every stock/cost table;
  manager = head office: the whole warehouse incl. setting costs, plus stores, food safety, marketing; only store_manager places
  shop orders (can_order_store); shop tablet can't send marketing requests; invoices paid/void and Stores/Settings
  are admin only (trigger invoice_status_guard). Menus per role in js/app.js NAV (5th item = roles).
- Shop orders (9 Nov 2026): store_orders/store_order_lines, RPCs place_store_order,
  order_catalogue, store_order_items, start_picking_store_order, mark_store_order_sent,
  cancel_store_order, open_store_orders; page js/pages/orders.js; Stock out takes
  `#/dispatch/<store>/<order>`. Local test: /var/tmp/harness/e2e-orders.js (7 checks pass).

## To finish setup (when the Supabase connector points at the Chai Green account)
1. `list_organizations` → pick the Chai Green org (NOT Wizardtec).
2. `create_project` name `chai-green-stock`, region `eu-west-2` (free tier).
3. Wait until ACTIVE_HEALTHY, then `apply_migration` with the whole of
   `supabase/schema.sql` (safe to re-run). Run `get_advisors` (security) after.
4. `get_project_url` + `get_publishable_keys` → put URL and anon/publishable key
   in `js/config.js`, commit, push to `main` (Vercel deploys automatically).
5. Tell the user to open the site and sign up first (first account = admin).
   Emails are auto-confirmed by a trigger, so the Site URL isn't needed for
   sign-up. For password-reset emails, the user should set Authentication →
   URL Configuration → Site URL to the Vercel address (optional).

## Working with the user (their instructions — always follow)
- Never ask the user to find someone else (IT person, colleague, etc.) to do a task.
  Claude chose the tools for this project, so Claude owns any set-up problems.
- The user is non-technical: do the work yourself wherever possible. When the user
  must do something, give ONE small step at a time, in plain words, and don't
  assume what they can see. Ask them what's on screen.
Never use the service_role key in browser code.
