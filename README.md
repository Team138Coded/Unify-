<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:2D6A4F,100:F4A261&height=220&section=header&text=Unify&fontSize=80&fontColor=ffffff&fontAlignY=38&animation=fadeIn&desc=Discover%20local.%20Buy%20local.&descSize=22&descAlignY=62" alt="Unify banner" width="100%" />

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&pause=1200&color=2D6A4F&center=true&vCenter=true&width=640&lines=Small+vendors+deserve+to+be+found.;Home+cooks%2C+potters%2C+tailors%2C+freelancers.;Smart+recommendations+from+day+one.;Built+with+the+MERN+stack." alt="Typing animation" />

<br/>

![MongoDB](https://img.shields.io/badge/MongoDB-2D6A4F?style=for-the-badge&logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-1A1A1A?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-F4A261?style=for-the-badge&logo=react&logoColor=1A1A1A)
![Node.js](https://img.shields.io/badge/Node.js-2D6A4F?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-F4A261?style=for-the-badge&logo=vite&logoColor=1A1A1A)

**Click any section below to open it.**

</div>

<br/>

<details open>
<summary><b>🌱 Overview</b></summary>

<br/>

Unify is a web platform that connects small and home based vendors with the buyers who are looking for them.

Many talented people sell home cooked food, handmade clothes, embroidery and clay crafts, but they have no online presence. Buyers who want to support them have no single place to look. Unify closes that gap.

| | Vendors | Buyers |
|:--|:--|:--|
| **Get** | A simple shop page with photos and contact details | A searchable place to find local vendors |
| **Do** | List products and manage them from a dashboard | Browse, filter and get recommendations |
| **Need** | No marketing budget or technical skills | Just an account |

**Aligned with the UN Sustainable Development Goals:** SDG 8 (Decent Work and Economic Growth), SDG 9 (Industry, Innovation and Infrastructure) and SDG 10 (Reduced Inequalities).

</details>

<details>
<summary><b>✨ Features</b></summary>

<br/>

<table>
<tr>
<td width="50%" valign="top">

**🏪 Vendor shops**
Profile page with cover image, category, city and contact number.

**📦 Product listings**
Up to 4 photos per product, price in PKR, tags and stock status.

**🔎 Search and filters**
Search by keyword. Filter by category, city and price.

</td>
<td width="50%" valign="top">

**🎯 Smart recommendations**
New users pick interests during onboarding and see relevant vendors immediately.

**🔐 Secure accounts**
Passwords are hashed and sessions use JSON Web Tokens.

**📱 Responsive design**
Works on laptops and phones.

</td>
</tr>
</table>

**Vendor categories:** food, clothing, embroidery, clay, freelance, crafts.

</details>

<details>
<summary><b>🧠 How the recommendations work</b></summary>

<br/>

Unify solves the cold start problem. A brand new user with no history still gets useful suggestions.

```mermaid
flowchart LR
    A[Visitor opens Unify] --> B{Logged in?}
    B -- No --> C[Most popular vendors]
    B -- Yes --> D{Picked interests?}
    D -- No --> C
    D -- Yes --> E[Score vendors by matching tags]
    E --> F[Add score from browsing history]
    F --> G[Top 8 vendors shown]
    C --> G
```

| Layer | What it uses | Effect |
|:--|:--|:--|
| Tags | Interests chosen at onboarding | 3 points per matching tag |
| History | Categories the user has viewed | Up to 5 points, grows over time |
| Fallback | Total sales | Used when nothing else is known |

</details>

<details>
<summary><b>🧱 Architecture</b></summary>

<br/>

```mermaid
flowchart TB
    U[Browser] --> R[React app built with Vite]
    R -->|Axios calls to /api| X[Express server on port 5000]
    X --> M[(MongoDB)]
    X --> C[Cloudinary image storage]
```

```
unify/
├── index.js              Express server entry
├── seed.js               Demo vendors and products
├── .env                  Secrets (never commit this)
├── models/               User, Vendor, Product
├── controllers/          Request logic
├── routes/               API endpoints
├── middleware/           Auth, validation, errors
├── utils/                Cloudinary helper
└── client/               React app
    └── src/
        ├── components/   Layout, UI, vendor and product cards
        ├── pages/        Home, Explore, Dashboard and more
        ├── hooks/        Data fetching hooks
        ├── store/        Auth state
        └── lib/          Axios setup
```

</details>

<details>
<summary><b>🛠️ Tech stack</b></summary>

<br/>

| Area | Tools |
|:--|:--|
| Frontend | React, Vite, React Router, TanStack Query, Zustand, Axios, React Hot Toast |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Auth | JSON Web Tokens, bcryptjs |
| Uploads | Multer and Cloudinary |
| Security | Helmet, express rate limit, express validator, CORS |
| Tools | Git, GitHub, Postman |

</details>

<details>
<summary><b>🚀 Quick start</b></summary>

<br/>

**You will need:** Node.js 18 or newer and MongoDB running locally.

<details>
<summary><b>🪟 Windows (PowerShell)</b></summary>

```powershell
git clone https://github.com/YOUR_USERNAME/unify.git
cd unify
npm install
cd client
npm install
cd ..
copy .env.example .env
npm run seed
npm run start
```

Open a second terminal:

```powershell
cd unify\client
npm run dev
```

</details>

<details>
<summary><b>🍎 macOS and Linux</b></summary>

```bash
git clone https://github.com/YOUR_USERNAME/unify.git
cd unify
npm install
cd client && npm install && cd ..
cp .env.example .env
npm run seed
npm run start
```

Open a second terminal:

```bash
cd unify/client
npm run dev
```

</details>

Then visit **http://localhost:5173**

**Demo data:** `npm run seed` loads six Pakistani vendors with 18 products across food, embroidery, clay, crafts and freelance. Every seeded vendor can sign in with the password `Unify@123` (for example `ayesha@unify.example`). Running the seed again refreshes those shops without duplicating them.

**Environment variables** (put these in `.env`)

| Variable | Description |
|:--|:--|
| `MONGO_URI` | `mongodb://127.0.0.1:27017/unify` for local MongoDB |
| `JWT_SECRET` | Any long random string (at least 32 characters in production) |
| `PORT` | Backend port, default 5000 |
| `CORS_ORIGIN` | Optional comma-separated browser origins, default `http://localhost:5173` |
| `CLOUDINARY_CLOUD_NAME` | From your Cloudinary dashboard |
| `CLOUDINARY_API_KEY` | From your Cloudinary dashboard |
| `CLOUDINARY_API_SECRET` | From your Cloudinary dashboard |

If the Cloudinary values are empty, image uploads fall back to a placeholder so you can still run the app.

</details>

<details>
<summary><b>📡 API reference</b></summary>

<br/>

| Method | Endpoint | Access | Purpose |
|:--|:--|:--|:--|
| POST | `/api/auth/register` | Public | Create an account |
| POST | `/api/auth/login` | Public | Log in and get a token |
| GET | `/api/auth/me` | Logged in | Get the current user |
| GET | `/api/vendors` | Public | List vendors with filters |
| GET | `/api/vendors/:id` | Public | Get one vendor |
| POST | `/api/vendors` | Vendor | Create a shop |
| PUT | `/api/vendors/:id` | Owner | Update a shop |
| GET | `/api/products` | Public | List products with filters |
| GET | `/api/products/:id` | Public | Get one product |
| POST | `/api/products` | Vendor | Add a product |
| PUT | `/api/products/:id` | Owner | Edit a product |
| DELETE | `/api/products/:id` | Owner | Delete a product |
| PUT | `/api/users/onboarding-tags` | Logged in | Save interests |
| PUT | `/api/users/change-password` | Logged in | Change password |
| GET | `/api/recommendations` | Optional | Get recommended vendors |
| POST | `/api/recommendations/track` | Logged in | Record a vendor view |

</details>

<details>
<summary><b>🗺️ Roadmap</b></summary>

<br/>

**Built for this semester**

* ✅ Accounts for buyers and vendors
* ✅ Vendor shops and product listings
* ✅ Search and filters
* ✅ Cold start recommendations
* ⬜ Payment gateway integration
* ⬜ Courier integration

**Planned for later**

* ⬜ Live chat between buyers and vendors
* ⬜ Reviews and trust badges
* ⬜ Mobile app version

</details>

<details>
<summary><b>👥 Team</b></summary>

<br/>

Built for the Web Technologies course, BS Computer Science, fifth semester.

| Name | Role |
|:--|:--|
| Sarah Shad | Developer |
| Fizza Ahmad | Developer |

</details>

<br/>

<div align="center">

**If Unify helped you discover something local, give it a ⭐**

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:F4A261,100:2D6A4F&height=120&section=footer" alt="footer" width="100%" />

</div>
