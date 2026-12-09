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
- [ ] Section 4: Vendor profile, Product detail, Dashboard, Add/Edit product — steps 1-3 + 6 built; steps 4, 5, 7, 8 left
- [ ] Section 5: Recommendation engine and search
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

## Packages installed
Root: express, nodemon, ejs, mongoose, express-session, dotenv, jsonwebtoken, bcryptjs, multer, cloudinary, cors
Client: react, axios, react-router-dom, @tanstack/react-query, zustand, react-hot-toast

## Open issues
- /dashboard/add-product and /dashboard/edit-product/:id are not routed yet (Section 4 steps 4-5). The Dashboard
  "Add product" / "Edit" buttons navigate there and the catch-all sends users home until those pages exist.
- Card skeletons (Section 4 step 7) are not written yet; VendorProfile and ProductDetail use page-level skeletons only.
- Cloudinary keys are not set, so uploads land in ./uploads and are served by the backend at /uploads/<file>.
  Once the keys exist, utils/upload.js switches to the Cloudinary secure_url automatically.
- The local Mongo DB (unify) is empty, so Home shows the "No vendors yet" EmptyState until data is seeded.

## Notes for next session
Section 6 still needs to install express-validator, helmet and express-rate-limit in the root.
Next: Section 4 step 4 (AddEditProduct.jsx with FormData + up to 4 image previews), step 5 (routes for add/edit),
step 7 (shimmer skeletons in VendorGrid/ProductGrid), step 8 (review), then Section 5.
Verified this session: `npm run build` passes (162 modules), `npx oxlint src` reports 0 warnings/errors, and a full HTTP
run against a throw-away `unify_smoke` DB (dropped afterwards) confirmed: register vendor -> POST /api/vendors ->
GET /api/vendors/mine -> multipart POST /api/products with an image (stored /uploads/<file>, GET returns 200 image/png,
vendor field = shop _id, inStock=false honoured) -> GET /api/products/:id (populated shopName/city/contactNumber) ->
GET /api/vendors/:id (owner name) -> PUT product kept its images -> DELETE product -> PUT /api/users/change-password
(wrong current password 401, new password logs in, old one rejected).