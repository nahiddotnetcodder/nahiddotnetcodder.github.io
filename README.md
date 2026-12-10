# Dynamic Personal Portfolio & Admin Management System

A production-oriented, zero-database personal portfolio website with a secure Admin Panel that manages all content through a single centralized JSON file (`public/db.json`) and GitHub repository media folders (`public/uploads/`).

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide React
- **Storage:** `public/db.json` + `public/uploads/{profile,projects,certificates,resume}/`
- **Serverless Write API:** Cloudflare Workers (`worker/index.js`) using the GitHub Contents API
- **Hosting:** GitHub Pages (with automated GitHub Actions deployment)

---

## Key Features

### Public Portfolio (`/#/`)
- Executive, responsive design (desktop, tablet, mobile) with **Light & Dark mode**
- Smooth section navigation with active section highlighting
- Dynamic rendering from `db.json`:
  1. Home / Hero (availability badge, profile photo, summary metrics, CV download, socials)
  2. About Me
  3. Technical Skills (category filters + proficiency bars)
  4. Professional Experience (vertical timeline + Current Role indicator)
  5. Projects (showcase grid, technology tags, live/GitHub links, detail modal)
  6. Education
  7. Certifications (certificate image lightbox + credential verification links)
  8. Contact Me (one-click copy + email composer)
  9. Footer

### Secure Admin Panel (`/#/login` & `/#/admin`)
- Protected by username/password authentication + **HTTP-only, Secure, HMAC-SHA256 signed session cookies**
- Dashboard overview with KPI counts, last-updated status, sync button, and JSON backup export
- Full CRUD & display-order controls for:
  - Personal Info, Profile Picture, CV/Resume PDF, and Social Media Links
  - Technical Skills (categories, proficiency slider, ordering)
  - Work Experience (with "Current / Present" toggle and ordering)
  - Projects (thumbnail upload/replace/delete, tech tags, featured flag, URLs)
  - Education
  - Certifications (certificate image upload/replace/delete, verification URLs)
- **Live Preview Modal** to inspect portfolio changes before or after saving
- **Optimistic Concurrency Control (SHA conflict handling)** to prevent overwriting simultaneous updates

---

## Project Structure

```text
├── .github/workflows/deploy.yml   # GitHub Pages CI/CD (ignores db.json & uploads commits)
├── public/
│   ├── uploads/
│   │   ├── profile/
│   │   ├── projects/
│   │   ├── certificates/
│   │   └── resume/
│   ├── db.json                    # Centralized portfolio data store
│   └── favicon.svg
├── server/
│   └── localApiPlugin.js          # Built-in dev-only API mirroring the Worker contract
├── src/
│   ├── admin/                     # Admin content managers & live preview modal
│   ├── components/                # Public portfolio sections & reusable UI primitives
│   ├── hooks/                     # useAuth, usePortfolio, useTheme
│   ├── layouts/                   # PublicLayout, AdminLayout
│   ├── pages/                     # Home, Login, AdminDashboard
│   ├── services/                  # api.js, githubService.js
│   ├── styles/                    # Tailwind CSS entry & custom utilities
│   ├── utils/                     # Client-side validation & helpers
│   ├── App.jsx
│   └── main.jsx
└── worker/
    ├── index.js                   # Production Cloudflare Worker API
    ├── wrangler.toml              # Worker configuration
    └── scripts/hash-password.mjs  # PBKDF2-SHA256 admin password hash generator
```

---

## Quick Start (Local Development)

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Start the development server:**
   ```bash
   npm run dev
   ```
3. Open `http://localhost:5173`:
   - Public Portfolio: `http://localhost:5173/#/`
   - Admin Login: `http://localhost:5173/#/login`
   - Default local dev credentials: `admin` / `admin123` (override via `.env.local` using `LOCAL_ADMIN_USERNAME` and `LOCAL_ADMIN_PASSWORD` — never prefix secrets with `VITE_`).

During `npm run dev`, the built-in local API writes changes directly to `public/db.json` and stores uploads in `public/uploads/` so you can test the entire workflow immediately.

---

## Production Deployment (GitHub Pages + Cloudflare Workers)

### 1. Create a GitHub Repository & Fine-Grained Token
1. Push this repository to GitHub (branch `main`).
2. Create a **Fine-Grained Personal Access Token** scoped **only** to this repository with **Contents: Read and write** permission.
   - **Never** place this token in `.env` or any `VITE_*` variable.

### 2. Deploy the Cloudflare Worker (`worker/`)
1. Update `worker/wrangler.toml`:
   - Set `GITHUB_OWNER`, `GITHUB_REPO`, `GITHUB_BRANCH`
   - Set `ALLOWED_ORIGINS` to your GitHub Pages origin (e.g., `https://username.github.io`)
2. Generate a secure PBKDF2-SHA256 password hash for your admin account:
   ```bash
   npm run hash-password
   ```
3. Deploy the Worker and configure all secrets server-side via Wrangler:
   ```bash
   cd worker
   npx wrangler deploy
   npx wrangler secret put GITHUB_TOKEN
   npx wrangler secret put ADMIN_USERNAME
   npx wrangler secret put ADMIN_PASSWORD_HASH
   npx wrangler secret put SESSION_SECRET
   ```
4. Note your deployed Worker URL (e.g., `https://personal-portfolio-api.your-subdomain.workers.dev`).

### 3. Configure GitHub Pages & Repository Variable
1. In your GitHub repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Go to **Settings → Secrets and variables → Actions → Variables** and add:
   - `VITE_API_BASE_URL` = `https://personal-portfolio-api.your-subdomain.workers.dev`
3. Trigger the **Deploy Portfolio to GitHub Pages** workflow (or push a code commit to `main`).

Once live:
- Public visitors load the latest `db.json` and uploaded assets dynamically via the Worker (with automatic fallback to GitHub Raw and bundled `./db.json`).
- Admin updates commit directly to `public/db.json` and `public/uploads/**` without triggering unnecessary GitHub Pages rebuilds, and changes appear immediately!

---

## Security Controls

- **PBKDF2-SHA256** password hashing with timing-safe verification
- **HttpOnly, Secure, SameSite=None** HMAC-SHA256 signed session cookies
- **Server-side GitHub PAT** stored exclusively as a Cloudflare Worker secret
- **Strict CORS origin allowlisting** for credentialed requests
- **Per-IP rate limiting** on login, write, and upload endpoints
- **Magic-byte binary validation** (JPEG, PNG, WebP, GIF, PDF) + size caps (2 MB images, 5 MB PDF)
- **Strict path validation** preventing directory traversal on uploads/deletions
- **Schema & URL sanitization** rejecting secret fields and unsafe URI schemes
- **Optimistic SHA concurrency checks** returning HTTP `409 Conflict` if `db.json` changed concurrently
