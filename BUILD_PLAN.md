# Unify — Full MERN Build Prompt
### How to use
Paste Section 1 first. When it stops or asks to continue, say **"continue"**. Each section is self-contained. Never skip a section. The AI tests, fixes, and cleans as it goes.

---

## SECTION 1 — Project scaffold + backend foundation

You are building **Unify**, a full-stack MERN web platform that connects small/home-based vendors (food, clothing, embroidery, clay, freelancers) with buyers. It has a cold-start recommendation engine, vendor profiles, product listings, search/filter, and payment + courier integrations.

**Stack:** MongoDB + Mongoose, Express.js, Node.js (backend), React + Vite (frontend in /client). No EJS anywhere.

**Rules you must follow throughout every section:**
- After writing each file, mentally run it and check for syntax errors, missing imports, and broken references before moving on.
- If you install a new npm package, install it in the correct folder (root for backend, /client for frontend).
- Remove any dead code, unused imports, or placeholder comments before finishing a section.
- Use `npm run start` for backend (not dev). The backend package.json already has this script pointing to index.js.
- Use `.env` for all secrets. Never hardcode MongoDB URI, JWT secret, or API keys.
- Keep components small and reusable. No 300-line components.
- Backend runs on port 5000. Frontend runs on port 5173 (Vite default). Frontend proxies `/api` to `http://localhost:5000`.

**Do this now:**

1. Create `.env` in root:
```
MONGO_URI=mongodb://localhost:27017/unify
JWT_SECRET=unify_secret_change_this
PORT=5000
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

2. Run in root: `npm install dotenv jsonwebtoken bcryptjs multer cloudinary cors`

3. Rewrite `index.js` as a clean Express server:
   - dotenv config at top
   - cors (allow http://localhost:5173)
   - express.json()
   - Connect Mongoose to MONGO_URI, log success or error
   - Mount routes: /api/auth, /api/vendors, /api/products, /api/users, /api/recommendations
   - 404 handler at bottom
   - Listen on PORT

4. Create folder structure:
```
/models         — User.js, Vendor.js, Product.js
/routes         — auth.js, vendors.js, products.js, users.js, recommendations.js
/middleware     — auth.js (JWT verify middleware)
/controllers    — authController.js, vendorController.js, productController.js, recommendationController.js
/utils          — cloudinary.js (Cloudinary config + upload helper)
```

5. Write `/models/User.js`:
   - name, email, password (hashed), role (enum: buyer, vendor, admin), avatar, onboardingTags (array of strings: food, clothing, embroidery, clay, freelance, crafts), createdAt
   - pre-save hook: bcrypt hash password if modified
   - method: comparePassword(candidate)

6. Write `/models/Vendor.js`:
   - owner (ref User), shopName, description, category (enum: food, clothing, embroidery, clay, freelance, crafts, other), city, contactNumber, coverImage, isVerified (default false), totalSales (default 0), createdAt

7. Write `/models/Product.js`:
   - vendor (ref Vendor), name, description, price, images (array of strings/URLs), category, inStock (default true), tags (array of strings), imageEmbedding (array of numbers, sparse — for recommendation engine), createdAt

8. Write `/middleware/auth.js`:
   - Verify JWT from Authorization header (Bearer token)
   - Attach req.user = decoded payload
   - Export: protect (required auth), optionalAuth (attach user if token exists, don't block if not)

9. Write `/utils/cloudinary.js`:
   - Configure Cloudinary from env
   - Export uploadToCloudinary(filePath) — uploads and returns secure_url
   - Export multer config (diskStorage to /tmp, accept images only, 5MB limit)

10. Write `/routes/auth.js` + `/controllers/authController.js`:
    - POST /api/auth/register — validate fields, create User, return JWT + user object (no password)
    - POST /api/auth/login — find by email, comparePassword, return JWT + user object
    - GET /api/auth/me — (protect middleware) return current user

11. Start the backend (`npm run start`), confirm Mongoose connects, confirm /api/auth/register and /api/auth/login return correct responses when tested mentally. Fix any issues before continuing.

12. Run in root: `npm create vite@latest client -- --template react`, then `cd client && npm install`, then `npm install axios react-router-dom @tanstack/react-query zustand react-hot-toast`

13. In `/client/vite.config.js`, add proxy:
```js
server: {
  proxy: {
    '/api': 'http://localhost:5000'
  }
}
```

14. Clean `/client/src`: delete App.css content, replace index.css with a CSS reset + CSS variables for the Unify color system:
    - Primary: #2D6A4F (deep green — vendor/growth)
    - Accent: #F4A261 (warm orange — discovery/warmth)  
    - Background: #F9F9F7
    - Surface: #FFFFFF
    - Text: #1A1A1A
    - Muted: #6B7280
    - Font: Inter (import from Google Fonts)

15. Create `/client/src/lib/api.js` — Axios instance with baseURL `/api`, interceptor that attaches JWT from localStorage to every request header.

16. Create `/client/src/store/authStore.js` — Zustand store: { user, token, setAuth(user, token), logout() }. Persist to localStorage.

After completing all steps, verify:
- Backend starts without errors
- /client folder exists with Vite + all packages installed
- All model files are syntactically correct
- No unused imports anywhere
Then say "Section 1 complete. Say continue for Section 2."

---

## SECTION 2 — Vendor + Product API + React layout shell

**Do this now:**

1. Write `/controllers/vendorController.js`:
   - createVendor(req, res) — protect, role must be vendor or admin, create Vendor linked to req.user._id, return vendor
   - getVendors(req, res) — public, supports query params: category, city, search (text search on shopName + description), page + limit (default 12), returns paginated vendors
   - getVendorById(req, res) — public, populate owner (name only)
   - updateVendor(req, res) — protect, only owner or admin
   - uploadVendorCover(req, res) — protect, multer single image, upload to Cloudinary, update coverImage field

2. Write `/routes/vendors.js` wiring up all vendorController methods.

3. Write `/controllers/productController.js`:
   - createProduct(req, res) — protect, find vendor by req.user._id, create product, handle up to 4 image uploads via Cloudinary
   - getProducts(req, res) — public, supports: vendorId, category, search, minPrice, maxPrice, page + limit (default 12)
   - getProductById(req, res) — public, populate vendor
   - updateProduct(req, res) — protect, owner only
   - deleteProduct(req, res) — protect, owner only

4. Write `/routes/products.js` wiring up all productController methods.

5. Test all routes mentally — check every req.params, req.body, and populate() call is correct. Fix before continuing.

6. In `/client/src/`, create this folder structure:
```
/components
  /layout      — Navbar.jsx, Footer.jsx, Layout.jsx
  /ui          — Button.jsx, Card.jsx, Badge.jsx, Spinner.jsx, EmptyState.jsx
  /vendor      — VendorCard.jsx, VendorGrid.jsx
  /product     — ProductCard.jsx, ProductGrid.jsx
/pages
  Home.jsx, Explore.jsx, VendorProfile.jsx, ProductDetail.jsx
  Login.jsx, Register.jsx, Dashboard.jsx, OnboardingTags.jsx
/hooks
  useVendors.js, useProducts.js, useAuth.js
```

7. Write `Navbar.jsx`:
   - Unify logo (text, styled with primary color) left
   - Nav links: Explore, (if logged in: Dashboard, logout button), (if not: Login, Register) right
   - Mobile: hamburger that toggles nav links
   - Reads from authStore

8. Write `Layout.jsx` — wraps children with Navbar + Footer, main content min-height calc

9. Write `Footer.jsx` — simple: Unify name, tagline "Discover local. Buy local.", copyright

10. Write `Button.jsx` — props: variant (primary, secondary, ghost, danger), size (sm, md, lg), loading (shows spinner), disabled, onClick, children. Pure CSS, no library.

11. Write `Card.jsx` — surface background, subtle shadow, border-radius 12px, padding, hover lift (transform translateY -2px). Props: children, onClick, className.

12. Write `Spinner.jsx` — CSS-only spinner, size prop (sm/md/lg)

13. Write `Badge.jsx` — small pill, variant prop (category colors: food=green, clothing=blue, embroidery=purple, clay=orange, freelance=teal, crafts=pink)

14. Write `VendorCard.jsx`:
    - Shows coverImage (fallback gradient by category color), shopName, category Badge, city, description (truncated 2 lines)
    - Clicking navigates to /vendor/:id
    - Uses Card component

15. Write `ProductCard.jsx`:
    - Shows first image (fallback placeholder), name, price (PKR formatted), vendor name, category Badge
    - Clicking navigates to /product/:id

16. Set up `App.jsx` with react-router-dom v6 routes:
```
/ → Home
/explore → Explore
/vendor/:id → VendorProfile
/product/:id → ProductDetail
/login → Login
/register → Register
/dashboard → Dashboard (protected)
/onboarding → OnboardingTags (protected, redirect here after register if no tags)
```
   - Wrap in Layout (but Login/Register use a minimal layout without full nav)
   - Protected route wrapper: redirect to /login if no token in authStore

17. Write `useVendors.js` hook — fetches /api/vendors with optional filters, uses @tanstack/react-query, returns { vendors, isLoading, error, fetchNextPage }

18. Write `useProducts.js` hook — same pattern for /api/products

After all steps, run frontend (`cd client && npm run dev`) mentally, verify no import errors, all components render without crashing. Fix before continuing.
Then say "Section 2 complete. Say continue for Section 3."

---

## SECTION 3 — Core pages: Home, Explore, Auth, Onboarding

**Do this now:**

1. Write `Home.jsx`:
   - Hero section: headline "Find the hidden gems in your city", subtext, two CTA buttons (Explore vendors, Sell on Unify)
   - Featured categories section: 6 category cards (food, clothing, embroidery, clay, freelance, crafts) with icon (emoji is fine), name, clicking navigates to /explore?category=X
   - Featured vendors section: fetches top 6 vendors (by totalSales), renders VendorGrid
   - How it works section: 3 steps (Browse categories → Find a vendor → Place your order) — only use numbered steps because it IS a sequence
   - No hero image for now (placeholder gradient background with the category color system)

2. Write `Explore.jsx`:
   - Left sidebar (or top filter bar on mobile): category filter (checkboxes), city input, price range slider (for products), toggle: Vendors / Products
   - Main area: search input at top, VendorGrid or ProductGrid depending on toggle
   - Reads filter state from URL query params (so filters are shareable/bookmarkable)
   - Infinite scroll or Load More button using useVendors / useProducts hooks
   - EmptyState component shown when no results

3. Write `Login.jsx`:
   - Email + password fields
   - Client-side validation: email format, password min 6 chars — show inline error messages (red text under field, no alert())
   - On submit: POST /api/auth/login, store token + user via authStore.setAuth, redirect to /dashboard
   - Link to Register page
   - Show Spinner on button while loading
   - Show toast on error (react-hot-toast)

4. Write `Register.jsx`:
   - Name, email, password, confirm password, role selector (Buyer or Vendor — styled as toggle, not raw select)
   - Validation: all fields required, email format, password match, password min 6 chars
   - On submit: POST /api/auth/register, store auth, redirect to /onboarding
   - Link to Login page

5. Write `OnboardingTags.jsx`:
   - Shown after registration, skippable
   - 6 large tag buttons (food, clothing, embroidery, clay, freelance, crafts) — toggle selected state
   - "What interests you?" heading, subtext explaining recommendations
   - On save: PUT /api/users/onboarding-tags (you will add this endpoint now — see step 6)
   - On skip or save: redirect to /dashboard
   - Min 1 tag selected to enable save button, skip always available

6. Add to `/routes/users.js` + `/controllers/userController.js` (create these now if not existing):
   - PUT /api/users/onboarding-tags — protect, update req.user onboardingTags array, return updated user
   - GET /api/users/profile — protect, return user (no password)
   - PUT /api/users/profile — protect, update name/avatar

7. Mount /api/users in index.js if not already done.

8. Write `EmptyState.jsx` — icon (emoji), title, subtitle, optional action button. Used in Explore when no results.

9. Add `<Toaster />` from react-hot-toast to App.jsx root.

10. Review all pages: check every API call uses the correct endpoint, every form has validation, every loading state shows Spinner, every error state shows toast or inline error. Fix anything missing.

After all steps, do a full mental walkthrough: register → onboarding → login → explore. Confirm no broken routes or missing states.
Then say "Section 3 complete. Say continue for Section 4."

---

## SECTION 4 — Vendor Profile, Product Detail, Dashboard

**Do this now:**

1. Write `VendorProfile.jsx` (/vendor/:id):
   - Fetch vendor by ID, show cover image (full width, 280px height, object-cover)
   - Shop name, category Badge, city, contact (show only if logged in), description
   - Products section below: ProductGrid filtered by this vendorId
   - If req.user is the owner: show "Edit Shop" button (opens inline edit form or navigates to /dashboard)
   - Loading skeleton (CSS, not a library) while fetching

2. Write `ProductDetail.jsx` (/product/:id):
   - Image gallery: main image large, thumbnails row below, clicking thumbnail swaps main image
   - Product name, price (large, PKR formatted), description, tags as Badges
   - Vendor info card (small): cover image thumbnail, shop name, city, link to vendor profile
   - "Contact Vendor" button — if logged in: shows vendor contact number. If not: prompts login with toast
   - In stock / Out of stock indicator
   - Related products section: 4 products from same vendor

3. Write `Dashboard.jsx`:
   - Tabs: Overview, My Shop (vendor only), My Products (vendor only), Settings
   - Overview tab: welcome message (user name), stats cards (if vendor: total products, shop views placeholder). If buyer: saved vendors placeholder, recent activity placeholder
   - My Shop tab (vendor only): show existing vendor profile or "Create your shop" form. Form fields: shopName, category (select), city, contactNumber, description. Submit → POST /api/vendors
   - My Products tab (vendor only): table/grid of their products, each row has Edit + Delete buttons. "Add Product" button opens inline form or navigates to /dashboard/add-product
   - Settings tab: edit name, email (read only), change password form (old password, new password, confirm)
   - If role is buyer: My Shop and My Products tabs are hidden

4. Write `/pages/AddEditProduct.jsx`:
   - Form: name, description, price, category, tags (comma-separated input → array), inStock toggle, image upload (up to 4, preview before upload)
   - Image preview: show thumbnail of selected images before submission
   - Submit: if editing (productId in URL), PUT /api/products/:id. If new, POST /api/products.
   - Client validation: name required, price must be positive number, at least 1 image

5. Add route `/dashboard/add-product` and `/dashboard/edit-product/:id` to App.jsx (both protected).

6. Add password change endpoint to usersController:
   - PUT /api/users/change-password — protect, verify old password with comparePassword, hash new password, save

7. Write loading skeletons for VendorCard and ProductCard (CSS animation, shimmer effect, same dimensions as the real cards). Show these in VendorGrid and ProductGrid while isLoading is true.

8. Review Dashboard: confirm vendor tab visibility is correctly gated by role. Confirm all API calls use correct methods and endpoints. Confirm image upload preview works before submission. Fix any issues.

After all steps, mentally walk through: create shop → add product → view vendor profile → view product detail → edit product from dashboard. Fix anything broken.
Then say "Section 4 complete. Say continue for Section 5."

---

## SECTION 5 — Recommendation engine + Search

**Do this now:**

1. Write `/controllers/recommendationController.js`:

   This is the cold-start recommendation engine. It has three layers that combine:

   **Layer 1 — Tag matching (cold start, always works):**
   - If user has onboardingTags, find vendors whose category matches any of those tags
   - Score: +3 per matching tag

   **Layer 2 — Category frequency (behavioral, grows over time):**
   - Track a simple viewHistory array on User model: [{ vendorId, category, timestamp }] — add this field to User model now
   - Score vendors whose category appears in viewHistory: +1 per view, capped at +5

   **Layer 3 — Fallback (no user or no tags):**
   - Return vendors sorted by totalSales descending (most popular first)

   Combine scores, deduplicate, sort descending, return top N (default 8).

   Endpoints:
   - GET /api/recommendations — optionalAuth, returns recommended vendors for current user (or fallback if no user)
   - POST /api/recommendations/track — protect, body: { vendorId, category } — append to req.user.viewHistory (keep last 50 entries only, trim older ones)

2. Update `User.js` model — add viewHistory field.

3. Wire up `/routes/recommendations.js` and mount in index.js.

4. Update `Home.jsx` featured vendors section to call GET /api/recommendations instead of a plain vendor fetch.

5. Write `useRecommendations.js` hook — calls /api/recommendations, uses react-query, returns { vendors, isLoading }.

6. In `VendorProfile.jsx`, when the page loads and a user is logged in, fire POST /api/recommendations/track with the vendor's ID and category (fire-and-forget, do not await, do not block UI).

7. Write `SearchBar.jsx` component:
   - Controlled input, debounced 400ms (write your own debounce with useRef + setTimeout, no library)
   - On change: calls parent-provided onSearch(query) callback
   - Shows a small clear (×) button when input is non-empty
   - Accessible: label, role=search, keyboard navigable

8. Integrate SearchBar into Explore.jsx — replace the existing search input with this component.

9. Update `getVendors` and `getProducts` backend controllers to support full-text search:
   - Use MongoDB regex search on name + description + tags fields (case insensitive)
   - Only build the regex query if search param is non-empty (do not run a regex on every request)

10. Write a `useDebouncedSearch.js` hook that takes a value and delay, returns the debounced value. Use this in Explore.jsx for the category/filter changes that trigger API calls.

11. Review the entire recommendation flow end-to-end: new user (no tags) sees popular vendors → user completes onboarding with tags → recommendations update → user browses vendors → viewHistory builds → recommendations improve. Confirm all data flows are wired correctly. Fix any broken connections.

After all steps, verify recommendation endpoint returns correct shape, track endpoint updates viewHistory correctly, search works for both vendors and products.
Then say "Section 5 complete. Say continue for Section 6."

---

## SECTION 6 — Polish, error handling, and production readiness

**Do this now:**

1. **Global error handling — backend:**
   - Write `/middleware/errorHandler.js` — catches errors passed via next(err), returns JSON { message, stack (dev only) }
   - Write `/middleware/notFound.js` — 404 handler
   - Mount both at the bottom of index.js (errorHandler after notFound)
   - Wrap every controller in try/catch and pass errors to next(err) — go through all controllers and add this if missing

2. **Input validation — backend:**
   - Install `express-validator` in root: `npm install express-validator`
   - Add validation middleware to auth routes: register (name required, email valid, password min 6), login (email valid, password present)
   - Add to vendor creation: shopName required, category must be valid enum value, city required
   - Add to product creation: name required, price must be positive number
   - Validation errors return 400 with array of error messages

3. **Frontend error boundaries:**
   - Write `ErrorBoundary.jsx` — class component, catches render errors, shows friendly "Something went wrong" message with a reload button
   - Wrap the entire App in ErrorBoundary in main.jsx

4. **404 page:**
   - Write `NotFound.jsx` — friendly message, link back to Home
   - Add `*` route in App.jsx pointing to NotFound

5. **Image handling — backend:**
   - In productController createProduct: after uploading to Cloudinary, delete the temp file from /tmp using fs.unlink
   - In vendorController uploadVendorCover: same cleanup
   - If Cloudinary env vars are empty (local dev without Cloudinary), skip the upload and return a placeholder URL instead of crashing

6. **Security:**
   - Install `helmet` and `express-rate-limit`: `npm install helmet express-rate-limit`
   - Add helmet() to index.js (before routes)
   - Add rate limiter: 100 requests per 15 minutes per IP, applied to all /api routes. Stricter limiter on /api/auth: 10 requests per 15 minutes.

7. **Performance — frontend:**
   - Add React.lazy + Suspense for all page components in App.jsx (code splitting by route)
   - Wrap lazy imports in Suspense with a fullscreen Spinner fallback
   - Memoize VendorCard and ProductCard with React.memo

8. **Responsive audit:**
   - Go through Navbar, Home, Explore, VendorProfile, Dashboard one by one
   - Confirm each has at least: mobile breakpoint at 768px, no horizontal overflow, touch-friendly tap targets (min 44px), readable font sizes (min 14px body)
   - Fix any layout that breaks on mobile

9. **Final cleanup:**
   - Remove all console.log statements from frontend (console.error is fine for caught errors)
   - Remove all TODO comments
   - Check all useEffect hooks have correct dependency arrays
   - Check all react-query keys are unique and consistent
   - Confirm .env is in .gitignore (add it if not)
   - Confirm /client/node_modules and /node_modules are in .gitignore

10. **README.md** — write a concise README in the project root:
    - Project name + one-line description
    - Setup: clone, npm install (root), cd client && npm install, create .env from example, npm run start (backend), cd client && npm run dev (frontend)
    - Environment variables table
    - Feature list (brief)
    - Tech stack

11. Final full-stack check: mentally run both servers simultaneously, walk through register → onboarding → explore with recommendations → view vendor → view product → create shop (vendor role) → add product → edit product → delete product → change password. Confirm every flow completes without errors. List any remaining issues and fix them.

Then say "Build complete. Unify is ready to run."

---

## QUICK REFERENCE — commands

```bash
# Root (backend)
npm run start

# Frontend
cd client && npm run dev

# Both simultaneously (install concurrently if you want one command)
npm install concurrently --save-dev
# add to root package.json scripts:
# "dev": "concurrently \"npm run start\" \"cd client && npm run dev\""
```

## ENV variables needed before running
| Variable | Where to get it |
|---|---|
| MONGO_URI | MongoDB Atlas → Connect → Drivers, or use localhost |
| JWT_SECRET | Any long random string |
| CLOUDINARY_CLOUD_NAME | cloudinary.com → Dashboard |
| CLOUDINARY_API_KEY | cloudinary.com → Dashboard |
| CLOUDINARY_API_SECRET | cloudinary.com → Dashboard |