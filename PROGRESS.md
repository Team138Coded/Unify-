# Unify Build Progress

Agent: read this file first. Do the first unchecked section only, then update this file.

## Config
Mongo URI: mongodb://127.0.0.1:27017/unify
Backend: root, port 5000, run with npm run start
Frontend: /client, Vite React, port 5173, proxies /api to port 5000
Cloudinary keys: not set yet. Use the placeholder URL fallback until they are added.

## Sections
- [x] Section 1: Backend foundation and React scaffold
- [x] Section 2: Vendor and Product API, React layout shell and components
- [x] Section 3: Core pages: Home, Explore, Login, Register, Onboarding (the walkthrough closes now that /dashboard exists)
- [x] Section 4: Vendor profile, Product detail, Dashboard, Add/Edit product (steps 1-8, review fixes included)
- [x] Section 5: Recommendation engine and search — steps 1-11 complete (engine, viewHistory, routes, Home recommendations, useRecommendations hook, vendor tracking, SearchBar, useDebouncedSearch, full-text search, end-to-end review)
- [ ] Section 6: Error handling, security, performance, cleanup, README

## Section 6 - backend audit and demo data (done, section still open)
- Routes use express-validator through middleware/validate.js with field-level errors:
  register (name letters/spaces 2-50, normalised email, strong password, role allow-list that blocks admin),
  login (generic "Invalid email or password"), shops (shopName 3-60, category enum, city 2+, PKR contact regex,
  one shop per account) and products (name, positive PKR price, category, ownership of the target shop).
- index.js: single route mount, helmet, global + stricter /api/auth rate limits, CORS allow-list, 10kb JSON limit,
  env guard for MONGO_URI/JWT_SECRET; middleware/errorHandler.js hides stack traces and maps Mongoose/Multer errors.
- Product PUT now parses multipart uploads and only updates fields that were sent (previously it wiped omitted fields).
- seed.js + `npm run seed`: 6 vendors, 18 products, verified Unsplash photos; re-running refreshes seeded shops in place.
- Verified: 40 validation/security assertions + 11 multipart assertions on a throwaway `unify_audit_test` DB;
  live API returned vendors=6, products=18 on the real `unify` DB; client production build passes.

## Buyer vs seller backend update (done this session)
- models/User.js: phone, city, deliveryAddress (trimmed strings).
- models/Vendor.js: businessType enum (individual_home | cottage_workshop | registered_business, default individual_home),
  cnic, fullAddress, whatsappNumber, verificationProofUrl, verificationStatus (pending | verified | rejected, default pending).
- middleware/validate.js: BUSINESS_TYPES, CNIC_REGEX, phoneRule, whatsappNumberRule, fullAddressRule, cnicRule,
  businessTypeRule, deliveryAddressRule; contactNumberRule now reuses phoneRule.
- routes/users.js + controllers/userController.js: PUT /profile validates and saves name, phone, city, deliveryAddress, avatar.
- routes/vendors.js + controllers/vendorController.js: POST and PUT now accept multipart `verificationProof`
  (multer -> Cloudinary via toImageUrls, local /uploads fallback), validate fullAddress, cnic, businessType,
  whatsappNumber; PUT is vendor/admin only; a new proof file sets verificationStatus back to pending.
- seed.js: every seeded owner gets phone/city/deliveryAddress and every shop gets fullAddress, whatsappNumber, cnic,
  businessType, verificationProofUrl and verificationStatus 'verified'. Still idempotent (upserts, replaces only seed products).
- Verified: 14 API assertions on a throwaway `unify_api_test` DB (dropped after) — admin-role rejection, weak password,
  generic login error, bad phone 400, profile save, bad CNIC 400, shop create with proof image 201, duplicate shop 409,
  shop update 200, bad price 400, product create/update/delete by owner; `npm run seed` = 6 vendors / 18 products on `unify`;
  `npm run start` boots with no errors and /api/vendors returns 200.

## Buyer vs seller frontend update (done this session)
- About (/about) and Contact (/contact) pages and the 4-column forest-green footer were already in the repo; verified they
  render with the brand theme and the Navbar links (About, Contact).
- Register: Buyer vs Seller / Vendor toggle, strong-password checklist and inline field errors already matched the API;
  the vendor option now reads "Seller / Vendor". Login: inline email/password checks kept, added a Buyer vs Seller explainer.
- client/src/components/vendor/SellerSetupForm.jsx (new): structured shop setup used by onboarding and Dashboard > My Shop.
  Fields: shop name, business type, category, city, full address, phone, WhatsApp, CNIC with auto-hyphen, description,
  verification proof image with preview (5 MB limit); submits multipart FormData to POST /api/vendors.
- client/src/lib/businessTypes.js (new): the three business type options. lib/validate.js: CNIC_PATTERN, isValidCnic, formatCnic.
- OnboardingTags.jsx: vendors get the shop setup form; buyers keep tag selection plus phone, city and delivery address
  (PUT /users/onboarding-tags then PUT /users/profile), with skip on both branches.
- Dashboard.jsx: My Shop uses SellerSetupForm when no shop exists and shows a Verified / Verification pending /
  Verification rejected badge plus business type when it does; Overview shows the verification state; Settings edits
  name, phone, city and delivery address (PUT /users/profile).
- Checked: `npm run build` passes (173 modules), oxlint 0 errors, and in the browser /about, /contact, /login,
  /register (empty-submit errors, role toggle), /onboarding (vendor form), /dashboard?tab=settings and ?tab=shop
  render with no console errors; CNIC auto-hyphen produced 12345-1234567-1. Buyer onboarding and a real shop submit
  were not run (they would write to the demo DB).

## Register role split and storefront scroll art (done this session)
- models/User.js: add `username` (unique, sparse, lowercase). Buyers must set one; vendors and older accounts do not.
- middleware/validate.js: USERNAME_REGEX + usernameRule (3-20 lowercase letters, numbers, underscores).
  phoneRule, fullAddressRule and deliveryAddressRule gained a required mode with clear "... is required" messages.
- routes/auth.js: POST /auth/register runs multer `verificationProof`, common rules (name, email, password, role), then
  only the rules for the posted role: buyer = username, phone, city, deliveryAddress; vendor = shopName, businessType,
  category, city, fullAddress, contactNumber, whatsapp, CNIC. Note: chaining `.if()` after rules does not skip them;
  the route now runs the selected rule array directly.
- controllers/authController.js: buyer gets a User; vendor gets a User plus a Vendor shop (verificationStatus pending,
  proof through utils/upload). Duplicate email/username return field errors. A failed vendor create deletes the new
  user and the uploaded file.
- Register.jsx: role toggle at the top, fields swap with a short fade. Buyer: full name, username (auto lowercased),
  email, phone, city, delivery address, password + confirm. Vendor: owner name, shop name, business type, category,
  email, phone, WhatsApp, city, CNIC (auto hyphen), full address, proof image with preview, password + confirm.
  Submit is multipart FormData; buyer goes to /onboarding, vendor goes to /dashboard?tab=shop.
- Home.jsx + index.css: storefront art (inner arch, awning, scallops, base) and four new page elements (awning
  divider, concentric arch, two craft stamps) drift in the existing requestAnimationFrame loop. Motion is
  viewport-relative and clamped so the illustration never breaks apart; reduced-motion gets a static page.
- Verified: `npm run build` passes (173 modules), oxlint 0 errors. Register API on a throwaway `unify_reg_test` DB
  (dropped after): buyer 201, duplicate username 400, missing buyer fields 400 with field messages, vendor 201 with
  pending shop, bad CNIC 400, buyer login 200, shop visible in GET /api/vendors; the test upload was removed.
  Browser: /register shows the right fields for Buyer and Seller / Vendor, the toggle switches them and there are no
  console errors. Scroll motion was not watched because the preview froze animations; the transforms were read once
  while scrolling and stay within the clamped range.

## Files created
Section 1:
index.js, .env
models/User.js, models/Vendor.js, models/Product.js
middleware/auth.js
utils/cloudinary.js
routes/auth.js, controllers/authController.js
client/vite.config.js (proxy), client/src/index.css
client/src/lib/api.js, client/src/store/authStore.js

Section 2:
controllers/vendorController.js
routes/vendors.js
controllers/productController.js
routes/products.js

Section 2 - client shell (built during the Section 3 session, steps 6-18):
client/src/App.jsx (routes + Toaster), client/src/main.jsx (QueryClient + BrowserRouter)
client/src/components/ui/: Button.jsx, Card.jsx, Badge.jsx, Spinner.jsx, EmptyState.jsx
client/src/components/layout/: Navbar.jsx, Footer.jsx, Layout.jsx
client/src/components/vendor/: VendorCard.jsx, VendorGrid.jsx
client/src/components/product/: ProductCard.jsx, ProductGrid.jsx
client/src/hooks/: useVendors.js, useProducts.js, useAuth.js
client/src/lib/: categories.js, format.js, errors.js, validate.js
client/src/index.css (full design system: tokens, buttons, forms, cards, navbar, hero, grids, explore, auth)
Removed client/src/App.css and the unused Vite assets (hero.png, react.svg, vite.svg)

Section 3 - done so far:
client/src/pages/Home.jsx
client/src/pages/Explore.jsx
client/src/pages/Login.jsx
client/src/pages/Register.jsx
client/src/pages/OnboardingTags.jsx
client/src/components/routing/ProtectedRoute.jsx
controllers/userController.js (getProfile, updateProfile, updateOnboardingTags)
routes/users.js (GET/PUT /profile, PUT /onboarding-tags — all protected)
client/src/App.jsx now routes /, /explore, /login, /register and /onboarding (inside ProtectedRoute)
utils/filters.js (multi-category helper)
Backend additions for these pages: vendorController supports ?category=food,crafts, ?city= partial match and ?sort=totalSales;
productController supports multi-category, ?limit= and populates vendor (shopName, city).

Section 4 - done so far (steps 1-3 + 6):
client/src/pages/VendorProfile.jsx, client/src/pages/ProductDetail.jsx, client/src/pages/Dashboard.jsx
client/src/App.jsx: /vendor/:id, /product/:id, /dashboard (protected)
client/vite.config.js: /uploads proxy
client/src/index.css: skeleton, vendor-hero, breadcrumb, product detail, dashboard/tabs/stat/shop-summary/product-table CSS
utils/upload.js (shared multer + Cloudinary-or-local URL helper); index.js serves /uploads statically
controllers/vendorController.js: getMyVendor, attachVendor, working cover upload; routes/vendors.js now protect + /mine
controllers/productController.js: products now store the Vendor _id (was the user id), ownership checks via the owned shop,
  parseBoolean for multipart flags, images through utils/upload
controllers/userController.js: changePassword; routes/users.js counts PUT /change-password (step 6)

Section 4 - steps 4, 5, 7:
client/src/pages/AddEditProduct.jsx (shared form for /dashboard/add-product and /dashboard/edit-product/:id)
client/src/components/vendor/VendorCardSkeleton.jsx, client/src/components/product/ProductCardSkeleton.jsx
client/src/components/vendor/VendorGrid.jsx + client/src/components/product/ProductGrid.jsx now render shimmer skeletons
client/src/App.jsx: added both product routes inside ProtectedRoute
client/src/index.css: product form, uploader previews, switch toggle, tag preview, skeleton card CSS

Section 4 step 8 (review) fixes:
Dashboard stats and the overview CTA now use the API `total` (not the first 12-page slice).
"My Products" has a Load more button wired to hasNextPage/fetchNextPage.
AddEditProduct invalidates ['product', id] as well as ['products'] so ProductDetail never shows stale data.
AddEditProduct image counter shows the active set (new uploads replace the saved gallery).

Section 5 - steps 1-3:
controllers/recommendationController.js (getRecommendations, trackView)
models/User.js: viewHistory [{ vendorId, category, timestamp }] (sub-schema, _id false)
routes/recommendations.js: GET / (optionalAuth), POST /track (protect) — /api/recommendations was already mounted in index.js
Scoring: onboarding tag match +3, each view of that category +1 (capped 5), popularity fill, limit default 8 / max 24.
trackView uses $push + $slice:-50 so the history never grows past 50 entries.

Section 6 - backend audit + seed:
middleware/validate.js (shared express-validator rules + handleValidation)
routes/auth.js, routes/vendors.js, routes/products.js, routes/users.js (rewritten with strict rules)
middleware/auth.js (requireRole guard), middleware/errorHandler.js (sanitised errors)
index.js (security middleware, env guard, exported app/start), seed.js, .env.example
Client: lib/validate.js (password strength), Register/Login/Dashboard aligned with the backend rules.

## Packages installed
Root: express, nodemon, ejs, mongoose, express-session, dotenv, jsonwebtoken, bcryptjs, multer, cloudinary, cors
Client: react, axios, react-router-dom, @tanstack/react-query, zustand, react-hot-toast

## Open issues
- Cloudinary keys are not set, so uploads land in ./uploads and are served by the backend at /uploads/<file>.
  Once the keys exist, utils/upload.js switches to the Cloudinary secure_url automatically.
- The local Mongo DB (unify) now has the six seed vendors and 18 products. `npm run seed` is safe to re-run:
  it upserts the seed users/shops and replaces only their products.
- The `other` vendor category exists in the model but is not exposed by the client category list.
- No shop-editing UI: PUT /api/vendors/:id works (protect + attachVendor) but the Dashboard My Shop tab only shows the
  summary; "Edit shop" on the vendor page lands on that summary. Section 6 polish candidate.
- Shop cnic, fullAddress and businessType are optional on create but validated when sent, so existing clients keep working;
  there is no admin review screen for verificationStatus yet.
- Client profile form still sends only name/avatar; phone, city and deliveryAddress are saved by the API but have no UI.
- Saved product images cannot be removed one by one; uploading new photos replaces the whole gallery.
- AddEditProduct has no role guard beyond the shop check: a buyer sees the "Create your shop first" EmptyState.
  Section 6 may add a real role guard.

## Notes for next session
Progress: backend audit and demo seeding are complete (Section 6 partly done). Remaining Section 6: responsive audit (mobile breakpoint at 768px, touch targets min 44px, font sizes min 14px), final cleanup (remove console.log, TODO comments, fix dependency arrays, .gitignore checks), and finishing README.md.
Verified this session: 51 API smoke assertions on a throw-away `unify_audit_test` DB (dropped after) covering
register/login/shop/product/user validation, admin-role rejection, duplicate-shop 409, product ownership 403,
multipart create/update/delete, helmet headers, JSON 404s and the 429 auth limiter; `npm run seed` populated
6 vendors + 18 products on `unify`; live API returned vendors=6, products=18; `npm run build` in /client passes.