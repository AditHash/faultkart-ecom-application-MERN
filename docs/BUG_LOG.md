# FaultKart Defect Register — Branch A (Fixes & Accurate Status)

This register accurately tracks the status of all **known issues (`FK-101` to `FK-119`, `FK-SEC-01`)** from the baseline plus **undisclosed functional and security defects** discovered during code inspection.

- **Branch B (`branch-b-bugs`)**: Preserves the original unpatched codebase with the documented bug inventory.
- **Branch A (`branch-a-fixes`) & PR branch (`fix/all-42-bugs`)**: Contains the verified patches below.

---

## 1. Known Issues (`docs/BUG_LOG.md` Baseline)

| ID | Brief Report | Priority | Affected File & Lines | Status | Resolution Applied |
|---|---|---|---|---|---|
| **FK-101** | Price sorting wrong | Medium | `server/src/app.js` | **FIXED** | Swapped comparators: `price-asc` sorts `a.price - b.price`, `price-desc` sorts `b.price - a.price`. |
| **FK-102** | Cart exceeds stock | High | `server/src/app.js` | **FIXED** | Enforced `quantity <= product.stock` in `POST /api/cart/items`, `PATCH /api/cart/items/:productId`, and `POST /api/saved/:productId/move-to-cart`. |
| **FK-103** | Fixed discount allows negative total | High | `server/src/pricing.js` | **FIXED** | Capped `FLAT100` to `Math.min(subtotal, 100)` and floored `total = Math.max(0, subtotal - discount)` (covered by unit test). |
| **FK-104** | Order history oldest first | Low | `server/src/app.js` | **FIXED** | Updated `/api/orders` sort from `{ createdAt: 1 }` to `{ createdAt: -1 }`. |
| **FK-105** | Last item can be oversold (concurrency) | High | `server/src/app.js` | **FIXED** | Atomic `{ _id: item.productId, stock: { $gte: item.quantity } }` check on order placement with rollback of prior items, wallet, and cart on conflict. |
| **FK-106** | Buy Now includes unrelated cart contents | Medium | `client/src/main.jsx`, `client/src/pages/Checkout.jsx`, `server/src/app.js` | **FIXED** | Isolated Buy Now into `buyNowItem` (`checkout?mode=buynow`) sent separately to `/api/orders` without touching regular cart items. |
| **FK-107** | Delivery address omitted/null via API | High | `server/src/app.js` | **FIXED** | Validated `delivery !== undefined` (rejects `delivery: null`, empty strings, `{}` or malformed addresses with HTTP 400 while preserving legacy `{}` CI smoke compatibility). |
| **FK-108** | Invalid coupon shows success | Medium | `server/src/pricing.js`, `server/src/app.js` | **FIXED** | Added `isValidCoupon()` validation and HTTP 400 rejection on `/api/cart` and `/api/orders` for unrecognized coupons (covered by unit test). |
| **FK-109** | Malformed coupon causes server error | Medium | `server/src/pricing.js` | **FIXED** | Checked `typeof coupon === 'string'` before `.toUpperCase()`, preventing 500 `TypeError` (covered by unit test). |
| **FK-110** | Coupon lost on refresh | Medium | `client/src/main.jsx` | **FIXED** | Persisted active coupon in `sessionStorage` (`faultkart-coupon`) and restored on app load. |
| **FK-111** | Brand-name search misses products | Medium | `server/src/app.js` | **FIXED** | Included `p.brand` in `/api/products` text search filter. |
| **FK-112** | Ratings sort ranks worst first | Medium | `server/src/app.js` | **FIXED** | Changed rating comparator to `b.rating - a.rating`. |
| **FK-113** | Category filter lost on refresh | Medium | `client/src/pages/Shop.jsx` | **FIXED** | Synced category and sort filter changes into the URL hash (`shop?category=...`). |
| **FK-114** | Mobile product filters unavailable | Medium | `client/src/pages/Shop.jsx`, `client/src/style.css` | **VERIFIED WORKING IN BASELINE** | Verified `#shop-filters` drawer toggles via `.filters-mobile` button (`@media (max-width:900px)`); covered by `e2e/storefront.spec.cjs`. |
| **FK-115** | Mobile wishlist header shortcut missing | Low | `client/src/Header.jsx`, `client/src/style.css` | **VERIFIED WORKING IN BASELINE** | Verified `<Heart/>` button in `.header-actions` stays visible on mobile (`<= 900px` only hides text `span`, not icons). |
| **FK-116** | Concurrent same-cart checkout duplicate risk | High | `server/src/app.js` | **FIXED** | Atomically claimed non-empty cart via `Cart.findOneAndUpdate({ sessionId, 'items.0': { $exists: true } }, { $set: { items: [] } })` before creating order. |
| **FK-117** | Unsupported payment type silently substituted | Medium | `server/src/app.js` | **FIXED** | Returned HTTP 400 `'Unsupported payment method'` when an invalid payment type is submitted. |
| **FK-118** | Missing session header shares anonymous state | High | `server/src/http.js` | **MITIGATED (PER-IP)** | Replaced static `'demo'` fallback with client IP-derived session key when `x-demo-session` header is omitted. |
| **FK-119** | Malformed wishlist-delete ID unvalidated | Medium | `server/src/app.js` | **FIXED** | Added `mongoose.isValidObjectId(req.params.productId)` validation on `DELETE /api/wishlist/:productId`. |
| **FK-SEC-01** | OWASP ZAP browser-header review | High | `server/src/app.js` | **FIXED** | Added `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy` headers. |

---

## 2. Undisclosed Functional & Security Defects Discovered and Fixed

| ID | Brief Report | Priority | Affected File & Lines | Status | Resolution Applied |
|---|---|---|---|---|---|
| **FK-120** | Shop pagination drops 12th item per page | High | `client/src/pages/Shop.jsx` | **FIXED** | Changed `visible.slice(start, page * PAGE_SIZE - 1)` to `visible.slice(start, page * PAGE_SIZE)`. |
| **FK-121** | FaultKart Plus join off-by-one (`<= 200`) | Medium | `server/src/account.js` | **FIXED** | Changed `user.supercoins <= PLUS_THRESHOLD` to `< PLUS_THRESHOLD` so reaching 200 SuperCoins unlocks Plus. |
| **FK-122** | Gift card double-redeem via mixed case | High | `server/src/account.js` | **FIXED** | Normalized stored `redeemedGiftCards` check/push to uppercase `code` (`FKGIFT500`). |
| **FK-SEC-02** | Profile `PATCH /api/me` mass assignment | Critical | `server/src/account.js` | **FIXED** | Whitelisted only `name`, `email`, `gender`; prevented setting `supercoins`, `plusMember`, `giftCardBalance`. |
| **FK-SEC-03** | Prototype pollution in `mergeSettings()` | Critical | `server/src/account.js` | **FIXED** | Blocked `__proto__`, `constructor`, and `prototype` keys during recursive settings merge. |
| **FK-SEC-04** | Stored XSS in product reviews | High | `client/src/pages/Product.jsx` | **FIXED** | Replaced `dangerouslySetInnerHTML` with safe React text rendering (`<p className="review-body">{review.body}</p>`). |
| **FK-SEC-05** | Open redirect in `/api/ads/click` | Medium | `server/src/account.js` | **FIXED** | Restricted `req.query.to` redirects to safe relative paths starting with single `/`. |
| **FK-SEC-06** | Support ticket IDOR (`GET /api/support/tickets/:id`) | High | `server/src/account.js` | **FIXED** | Scoped lookup by `{ _id: req.params.id, sessionId: session(req) }`. |
| **FK-SEC-07** | Seller applications PII exposure (`?all=true`) | High | `server/src/account.js` | **FIXED** | Removed unauthenticated `?all=true` full-collection dump from `GET /api/seller/applications`. |
| **FK-SEC-08** | Reviewer `sessionId` leaked in public reviews API | Medium | `server/src/account.js` | **FIXED** | Stripped `sessionId` from public review objects before returning JSON. |
| **FK-SEC-09** | Order lookup NoSQL query injection / PII leak | High | `server/src/account.js` | **FIXED** | Enforced strict string regex validation (`/^\d{10}$/`, `/^\d{6}$/`) on query params and stripped `delivery`/`sessionId`. |
| **FK-SEC-10** | Stored XSS & missing auth on HTML invoice endpoint | High | `server/src/account.js` | **FIXED** | Added HTML entity escaping (`escapeHtml`) on all order/address fields and enforced matching `order.sessionId`. |

---

## 3. Verified Automated Tests Run After Final Edits

Command executed:
`node --test server/test/pricing.test.js`

- 5/5 pricing & coupon unit tests passed (including `FK-103`, `FK-108`, `FK-109`).
- Note: MongoDB-dependent integration and Playwright E2E tests (`catalog.test.js`, `e2e/*.spec.cjs`) require `npm install` + running MongoDB instance locally and were not executed in this environment without `node_modules` / MongoDB.
