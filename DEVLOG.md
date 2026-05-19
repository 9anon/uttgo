# DEVLOG — uttgo.com React Migration
_Last updated: 2026-05-17_

---

## Project Overview

**Site:** UTTGO (uttgo.com) — Thai local directory (สถานที่ท่องเที่ยว ที่พัก อาหาร อุตรดิตถ์)  
**Goal:** Replace PHP-rendered frontend with React SPA. PHP remains as JSON API backend.  
**DB:** MySQL — database `uttgocom_uttaraditguide`

---

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 19 + TypeScript + Vite 8 + Tailwind CSS v4 |
| Routing | React Router v7 (BrowserRouter) |
| Data fetching | TanStack React Query v5 |
| HTTP client | Axios |
| SEO | react-helmet-async |
| Backend API | PHP 8 + PDO (JSON endpoints in `/api/`) |
| Auth (admin) | Pure-PHP JWT (HMAC-SHA256, no Composer) stored in localStorage |
| Build output | `react-app/dist/` → Vite `outDir: '../'` → `public_html/` root |

---

## Directory Structure

```
Z:\public_html\
├── index.html              ← React SPA entry (built by Vite)
├── index.php               ← PHP fallback: readfile(index.html) for servers that serve .php first
├── .htaccess               ← mod_rewrite: API/assets bypass React; everything else → /index.html
├── assets/                 ← Vite build output (JS/CSS)
├── api/
│   ├── _init.php           ← Shared: PDO, format_listing(), format_blog(), paginate(), thai_date_str()
│   ├── home.php            ← GET → { travel[], hotel[], food[] }
│   ├── listings.php        ← GET paginated, filters: cat_id, amphoe_id, q, page, limit
│   ├── listing.php         ← GET by id → full listing with keywords + images
│   ├── blogs.php           ← GET paginated, filters: cat_id, page, limit
│   ├── blog.php            ← GET by id → full blog with HTML description
│   ├── blog_categories.php ← GET → BlogCategory[] with counts
│   ├── categories.php      ← GET → Category[] with listing counts
│   ├── category.php        ← GET by slug → { category, items[], total, has_more }
│   ├── amphoes.php         ← GET → Amphoe[]
│   ├── amphoe.php          ← GET by id → { amphoe, items[], total, has_more }
│   ├── search.php          ← GET q, page, limit → PaginatedResponse<Listing>
│   ├── latest.php          ← GET page, limit → PaginatedResponse<Listing>
│   ├── popular.php         ← GET → top-50 UNION listings+blogs by view
│   ├── travel.php          ← GET page, limit → { pinned[], items[], total, has_more }
│   ├── hotel.php           ← same as travel.php
│   ├── food.php            ← same as travel.php
│   ├── official.php        ← GET paginated listings (post_type=1)
│   ├── featured.php        ← GET paginated listings (post_featured=1)
│   ├── keywords.php        ← GET → Keyword[] sorted by view
│   ├── tags.php            ← GET tag, page, limit → PaginatedResponse<Listing>
│   ├── page.php            ← GET slug → { title, content } (CMS pages)
│   ├── view.php            ← POST { id, type } → increments view count
│   ├── ip.php              ← GET → { ip: string }
│   ├── settings.php        ← GET → public site settings from uttguide_settings
│   └── admin/
│       ├── _init.php       ← JWT helpers: jwt_create(), jwt_verify(), admin_auth(), respond(), body(), paginate_admin()
│       ├── login.php       ← POST { username, password } → { token, name }
│       ├── stats.php       ← GET → dashboard counts + top listings
│       ├── listings.php    ← GET paginated + POST create
│       ├── listing.php     ← GET/PUT/DELETE by id
│       ├── blogs.php       ← GET paginated + POST create
│       ├── blog.php        ← GET/PUT/DELETE by id
│       ├── categories.php  ← GET/POST/PUT/DELETE for uttguide_category
│       ├── amphoes.php     ← GET/POST/PUT/DELETE for uttguide_amphoe
│       ├── settings.php    ← GET/PUT site settings (uttguide_settings table)
│       └── upload.php      ← POST multipart → saves to postImage/ or blogImage/
├── react-app/
│   ├── vite.config.ts      ← outDir: '../', proxy /api/, /postImage/, /blogImage/
│   ├── index.html          ← includes Prompt font + FontAwesome 6 CDN
│   └── src/
│       ├── main.tsx        ← Provider tree: AdminAuthProvider > AmphoeProvider > HelmetProvider > QueryClient > BrowserRouter
│       ├── App.tsx         ← All routes (public + /admin/*)
│       ├── index.css       ← Tailwind v4 + @theme CSS vars + dark variant + Prompt font
│       ├── types/
│       │   ├── listing.ts
│       │   ├── blog.ts
│       │   ├── category.ts
│       │   ├── api.ts        (PaginatedResponse<T>)
│       │   └── settings.ts   (SiteSettings interface + defaultSiteSettings)
│       ├── utils/
│       │   ├── api.ts        (axios, no baseURL — same origin)
│       │   └── imageUrl.ts   (postImageUrl, blogImageUrl)
│       ├── hooks/
│       │   ├── useDarkMode.ts
│       │   ├── useSiteSettings.ts  ← fetches /api/settings.php, staleTime: Infinity
│       │   └── usePaginatedItems.ts
│       ├── context/
│       │   └── AmphoeContext.tsx   ← global district filter, persisted in localStorage
│       ├── components/
│       │   ├── layout/
│       │   │   ├── Layout.tsx
│       │   │   ├── Header.tsx     ← Amphoe selector + dark mode toggle + nav
│       │   │   └── Footer.tsx
│       │   └── ui/
│       │       ├── PostCard.tsx
│       │       ├── BlogCard.tsx   ← shows cat_name badge (grid + list modes)
│       │       ├── CategoryCard.tsx
│       │       ├── SearchInput.tsx
│       │       ├── LikeLoveButtons.tsx
│       │       ├── ShareButtons.tsx
│       │       ├── LoadMoreButton.tsx
│       │       ├── Skeleton.tsx   (CardSkeleton, BlogCardSkeleton, etc.)
│       │       ├── EmptyState.tsx
│       │       └── ErrorMessage.tsx
│       ├── pages/
│       │   ├── HomePage.tsx
│       │   ├── SearchPage.tsx
│       │   ├── BlogsPage.tsx      ← category filter tabs + blog grid/list
│       │   ├── BlogDetailPage.tsx
│       │   ├── CategoryPage.tsx
│       │   ├── CategoryDetailPage.tsx
│       │   ├── AmphoePage.tsx
│       │   ├── ListingDetailPage.tsx
│       │   ├── ListingsPage.tsx
│       │   ├── LatestPage.tsx
│       │   ├── PopularPage.tsx
│       │   ├── TravelPage.tsx     (also exports HotelPage, FoodPage)
│       │   ├── OfficialPage.tsx
│       │   ├── FeaturedPage.tsx
│       │   ├── KeywordsPage.tsx
│       │   ├── MapsPage.tsx
│       │   ├── TagPage.tsx
│       │   ├── CmsPage.tsx
│       │   ├── AdvertisingPage.tsx
│       │   └── NotFoundPage.tsx
│       └── admin/
│           ├── AdminAuthContext.tsx   ← JWT in localStorage, provides { user, login, logout }
│           ├── adminApi.ts            ← axios + JWT Bearer interceptor
│           ├── AdminLayout.tsx        ← sidebar + mobile overlay + dark mode toggle
│           ├── ProtectedRoute.tsx     ← redirect to /admin/login if not authed
│           ├── components/
│           │   ├── Modal.tsx
│           │   ├── ListingForm.tsx    ← full CRUD form (images, categories, amphoe, hours)
│           │   └── BlogForm.tsx       ← full CRUD form (cover upload, TinyMCE-compatible)
│           └── pages/
│               ├── AdminLoginPage.tsx     ← standalone (no sidebar), JWT login
│               ├── AdminDashboardPage.tsx ← stats cards + top listings table
│               ├── AdminListingsPage.tsx  ← paginated table + add/edit modals
│               ├── AdminBlogsPage.tsx     ← paginated table + add/edit modals, shows cat_name
│               ├── AdminCategoriesPage.tsx
│               ├── AdminAmphoesPage.tsx
│               └── AdminSettingsPage.tsx  ← site settings form (name, colors, social, SEO)
```

---

## Key Implementation Notes

### .htaccess (SPA routing)
```apache
RewriteEngine On
RewriteRule ^_adminarea_/.*$ - [L]
RewriteRule ^api/.*\.php$ - [L]
RewriteRule ^add_code\.php$ - [L]
RewriteRule ^get_search_suggestions\.php$ - [L]
RewriteRule ^action_upload\.php$ - [L]
RewriteRule ^sitemap\.xml$ sitemap.php [L]
RewriteRule ^postImage/.*$ - [L]
RewriteRule ^blogImage/.*$ - [L]
RewriteRule ^img/.*$ - [L]
RewriteRule ^assets/.*$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^.*$ /index.html [L]
```

### Dark Mode
- `index.html` has inline `<script>` to add `.dark` to `<html>` before React mounts (prevents FOUC)
- `useDarkMode` hook toggles `document.documentElement.classList.toggle('dark')`, persists in localStorage
- Tailwind v4 dark variant: `@variant dark (&:where(.dark, .dark *))`

### Amphoe (District) Filter
- `AmphoeContext` stores selected amphoe in state + localStorage
- All data-fetching queries include `amphoe_id` from context
- Header shows amphoe dropdown + clear button
- Selected amphoe shows blue banner below header

### Admin Auth (JWT)
- PHP: pure HMAC-SHA256, no Composer needed
- JWT_SECRET = `'uttgo_admin_' . $dbpass`
- Token expiry: 7 days
- Stored in localStorage as `adminUser: { name, token }`
- `adminApi.ts` injects `Authorization: Bearer <token>` on every request
- `admin_auth()` in PHP verifies token on every admin API call

### Settings (uttguide_settings table)
- Auto-created by `api/settings.php` and `api/admin/settings.php` on first request
- Fields: site_name, site_tagline, site_description, color_primary, color_secondary, color_accent, copyright, about_text, contact_email, contact_phone, contact_address, fb_url, line_url, ig_url, youtube_url, meta_title, meta_description
- Public read: `GET /api/settings.php`
- Admin read/write: `GET/PUT /api/admin/settings.php`
- React: `useSiteSettings()` hook queries with `staleTime: Infinity`
- Used in: `Header.tsx` (site_name, colors), `Footer.tsx`, `HomePage.tsx` (SEO meta)

### Vite Dev Proxy (vite.config.ts)
```ts
proxy: {
  '/api': { target: 'https://www.uttgo.com', changeOrigin: true },
  '/get_search_suggestions.php': { target: 'https://www.uttgo.com', changeOrigin: true },
  '/add_code.php': { target: 'https://www.uttgo.com', changeOrigin: true },
  '/postImage': { target: 'https://www.uttgo.com', changeOrigin: true },
  '/blogImage': { target: 'https://www.uttgo.com', changeOrigin: true },
}
```

---

## DB Tables Used

| Table | Purpose |
|---|---|
| `uttguide_listings` | Main listings (สถานที่ ที่พัก อาหาร) |
| `uttguide_listing_images` | Multiple images per listing (auto-created) |
| `uttguide_category` | Listing categories |
| `uttguide_amphoe` | Districts (อำเภอ) |
| `uttguide_blogs` | Blog posts |
| `uttguide_blogcategory` | Blog categories |
| `uttguide_keyword` | Keywords/tags |
| `uttguide_settings` | Site settings key-value store (auto-created) |
| `ot_admin` | Admin user accounts (existing) |

---

## Changes Made (Chronological)

1. Created `api/` folder with all JSON endpoints (PHP/PDO)
2. Set up React + TypeScript + Vite + Tailwind CSS v4 in `react-app/`
3. Built all 20+ public pages and shared components
4. Configured Vite `outDir: '../'` to build to `public_html/` root
5. Replaced header search with global Amphoe (district) selector
6. Added ยอดนิยม (Popular) page to nav
7. Deleted all old PHP frontend files (54 files, 7 folders) that were replaced by React
8. Built Admin Panel at `/admin/*` with JWT auth, full CRUD for listings/blogs/categories/amphoes
9. Fixed admin login to be standalone (no sidebar) for security
10. Added Settings page to admin panel
11. Added blog category badges + filter tabs to BlogsPage
12. Created `uttguide_settings` DB table (key-value) for site-wide settings

---

## Known Issues / Gotchas

- `vite.config.ts` warns about `outDir` being a parent of `root` — safe to ignore, use `emptyOutDir: false`
- `index.php` must exist as fallback for servers that default to `.php` over `.html`
- Tailwind v4 native binding may error after package-lock changes — fix: delete `package-lock.json` + `npm install`
- `import type { ReactNode }` must be a type-only import when `verbatimModuleSyntax` is enabled

---

## Deploy Checklist

- [ ] `npm run build` in `react-app/` → outputs to `public_html/`
- [ ] Verify `public_html/index.html` and `assets/` exist
- [ ] Verify `public_html/index.php` exists (PHP fallback)
- [ ] Verify `.htaccess` mod_rewrite is active
- [ ] Test: `/`, `/blogs`, `/listing/1-test`, `/admin/login`, `/_adminarea_/` all work
- [ ] Test: dark mode persists on refresh
- [ ] Test: amphoe filter persists across pages
- [ ] Test: admin CRUD operations
- [ ] Test: site settings save + reflect in public frontend
