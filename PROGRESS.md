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

## Packages installed
Root: express, nodemon, ejs, mongoose, express-session, dotenv, jsonwebtoken, bcryptjs, multer, cloudinary, cors
Client: react, axios, react-router-dom, @tanstack/react-query, zustand, react-hot-toast

## Open issues
- Cloudinary keys are not set, so uploads land in ./uploads and are served by the backend at /uploads/<file>.
  Once the keys exist, utils/upload.js switches to the Cloudinary secure_url automatically.
- The local Mongo DB (unify) is empty, so Home shows the "No vendors yet" EmptyState until data is seeded.
- No shop-editing UI: PUT /api/vendors/:id works (protect + attachVendor) but the Dashboard My Shop tab only shows the
  summary; "Edit shop" on the vendor page lands on that summary. Section 6 polish candidate.
- Saved product images cannot be removed one by one; uploading new photos replaces the whole gallery.
- AddEditProduct has no role guard beyond the shop check: a buyer sees the "Create your shop first" EmptyState.
  Section 6 may add a real role guard.

## Notes for next session
Progress: NotFound component created, ErrorBoundary wrapped App, `*` route exists in App.jsx (currently navigates to /). Next: responsive audit (mobile breakpoint at 768px, touch targets min 44px, font sizes min 14px), final cleanup (remove console.log, TODO comments, fix dependency arrays, .gitignore checks), and README.md.
Verified this session: recommendations on a throw-away `unify_smoke` DB (dropped after) — guest and tagless user get
popular order (30 > 12 > 8 > 5 sales, strategy 'popular'); after tags clay+embroidery the clay and embroidery shops
jump to the front (strategy 'personalised'); three tracked crafts views inserted Craft Loft between them (+1 per view);
52 further views trimmed the history back to exactly 50 and dropped Craft Loft out of the behavioural scores;
invalid vendorId -> 400, missing token -> 401, ?limit=2 returns 2.