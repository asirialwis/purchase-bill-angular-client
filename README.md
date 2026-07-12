# 🧾 Purchase Bill App — Angular 21 Frontend

A modern, responsive **Angular 21 Single Page Application** for managing purchase bills. Built with a clean light-themed UI, this application integrates with the .NET 8 PurchaseBillAPI backend and features secure JWT-based session management using HttpOnly cookies.

---

## 📐 System Architecture

![System Architecture](architecture.png)

---

## ✨ Key Features

| Feature | Description |
|---|---|
| **Secure Authentication** | Login page with form validation, JWT decoding, and HttpOnly cookie session management. |
| **Purchase Bill Management** | Full-featured bill entry with item autocomplete, batch selection, real-time cost calculations, and dynamic data table. |
| **Structured Summary Panel** | Right sidebar displaying Item Summary, Financial Summary, Tax Summary, and Net Total — matching the assignment specification. |
| **Username Display** | Decoded `User_Display_Name` from JWT displayed in the header after login. |
| **Reactive State** | Powered by Angular Signals for efficient, fine-grained reactivity. |
| **Reusable Components** | Shared `DataTable`, `InputField`, `LoadingSpinner`, and `Notification` components. |

---

## 🛠️ Tech Stack

- **Framework:** Angular 21 (Standalone Components — no NgModules)
- **Language:** TypeScript 5.9
- **Styling:** SCSS with custom design system (variables, mixins, typography)
- **State Management:** Angular Signals
- **HTTP:** Angular `HttpClient` with functional interceptors
- **Routing:** Angular Router with lazy-loaded feature modules
- **Font:** Google Fonts — Inter

---

## 📁 Project Structure

```
purchase-bill-app/
├── src/
│   ├── app/
│   │   ├── core/                          # Singleton services, guards, interceptors
│   │   │   ├── guards/
│   │   │   │   └── auth.guard.ts          # Route guard — redirects unauthenticated users
│   │   │   ├── interceptors/
│   │   │   │   ├── auth.interceptor.ts    # Adds withCredentials for HttpOnly cookie
│   │   │   │   └── error.interceptor.ts   # Global HTTP error handler
│   │   │   ├── models/
│   │   │   │   ├── location.model.ts      # Location API response model
│   │   │   │   ├── login.model.ts         # Login request/response models
│   │   │   │   └── purchase-bill.model.ts # Bill item & summary interfaces
│   │   │   └── services/
│   │   │       ├── auth.service.ts        # Auth logic, JWT decode, session signals
│   │   │       ├── location.service.ts    # Location API with RxJS caching
│   │   │       └── notification.service.ts# Toast notification service
│   │   │
│   │   ├── features/                      # Feature modules (lazy-loaded)
│   │   │   ├── login/
│   │   │   │   ├── login.component.ts     # Login page logic
│   │   │   │   ├── login.component.html   # Login page template
│   │   │   │   └── login.component.scss   # Login page styles
│   │   │   └── purchase-bill/
│   │   │       ├── purchase-bill.component.*  # Container (smart) component
│   │   │       └── components/
│   │   │           ├── bill-form/         # Item entry form with autocomplete
│   │   │           ├── bill-table/        # Items data table
│   │   │           └── bill-summary/      # Right sidebar summary panel
│   │   │
│   │   ├── shared/                        # Reusable UI components
│   │   │   └── components/
│   │   │       ├── data-table/            # Generic data table component
│   │   │       ├── input-field/           # Form input with validation
│   │   │       ├── loading-spinner/       # Loading indicator
│   │   │       └── notification/          # Toast notification display
│   │   │
│   │   ├── app.component.ts              # Root component
│   │   ├── app.config.ts                 # App providers & interceptor registration
│   │   └── app.routes.ts                 # Route definitions with lazy loading
│   │
│   ├── environments/
│   │   └── environment.development.ts    # API base URL config
│   │
│   ├── styles/                           # SCSS Design System
│   │   ├── _variables.scss               # Colors, spacing, shadows, breakpoints
│   │   ├── _mixins.scss                  # Reusable SCSS mixins
│   │   ├── _typography.scss              # Font imports & base typography
│   │   ├── _animations.scss              # Keyframe animations
│   │   └── _reset.scss                   # CSS reset/normalize
│   │
│   ├── styles.scss                       # Global stylesheet entry point
│   └── main.ts                           # Application bootstrap
│
├── proxy.conf.json                       # Dev proxy to .NET backend
├── angular.json                          # Angular CLI configuration
├── tsconfig.json                         # TypeScript configuration
└── package.json                          # Dependencies & scripts
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v20 or later)
- [Angular CLI](https://angular.dev/tools/cli) (v21)
- The [PurchaseBillAPI](../PurchaseBillAPI/) backend running on `localhost:5020`

### 1. Clone the Repository

```bash
git clone <repository-url>
cd purchase-bill-app
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Development Server

```bash
npm start
```

The application will be available at: **http://localhost:4200**

> **Note:** The dev server is configured with a proxy (`proxy.conf.json`) that routes all `/api/*` requests to the .NET backend at `http://localhost:5020`.

---

## 🔐 Authentication & Session Management

### Login Flow

1. User enters credentials on the **Login Page**.
2. `AuthService` sends a `POST /api/Auth/login` request with `withCredentials: true`.
3. The backend returns a JSON response containing the JWT and sets an **HttpOnly cookie** (`auth_token`).
4. `AuthService` decodes the JWT payload (using a built-in Base64 decoder) to extract the `User_Display_Name`.
5. The display name is stored in `sessionStorage` (for persistence across reloads) and exposed as an Angular Signal.
6. The username is displayed in the Purchase Bill page header.

### Subsequent API Requests

- The `AuthInterceptor` automatically adds `withCredentials: true` to all `/api/` requests.
- The browser natively attaches the `auth_token` HttpOnly cookie to every request.
- The frontend **never** stores or transmits the raw JWT token — the cookie handles it securely.

### Session Lifecycle

| Event | Action |
|-------|--------|
| Login success | Display name stored in `sessionStorage`, auth signal set to `true` |
| Page reload | Session restored from `sessionStorage` |
| Logout | `sessionStorage` cleared, redirected to `/login` |
| Tab close | `sessionStorage` is automatically cleared by the browser |

---

## 🧩 Component Architecture

The application follows the **Smart/Dumb (Container/Presentational)** component pattern:

```
PurchaseBillComponent (Smart — Container)
├── BillFormComponent (Dumb — Presentational)
│   └── Emits: itemAdded event
├── BillTableComponent (Dumb — Presentational)
│   └── Receives: items[] input
└── BillSummaryComponent (Dumb — Presentational)
    └── Receives: computed summary input
```

### Summary Panel Sections

The right sidebar summary panel is divided into four sections as per the assignment specification:

| Section | Fields |
|---------|--------|
| **Item Summary** | Total Items, Total Qty |
| **Financial Summary** | Gross Total, Item Discount, Overall Discount, Total Discounts, Total Before Tax |
| **Tax Summary** | Total Tax, Suspended Tax |
| **Net Total** | Rs. (computed net total) |

---

## 🎨 Design System

The application uses a custom SCSS design system with a clean **light theme**:

### Color Palette

| Token | Value | Usage |
|-------|-------|-------|
| `$color-primary` | `#2563eb` | Buttons, active tabs, header bar |
| `$color-bg-primary` | `#ffffff` | Card backgrounds |
| `$color-bg-secondary` | `#f8fafc` | Page background |
| `$color-text-primary` | `#0f172a` | Body text |
| `$color-success` | `#16a34a` | Add button, success toasts |
| `$color-error` | `#dc2626` | Validation errors |

### Typography

- **Font Family:** Inter (Google Fonts)
- **Weights:** 300–800
- **Scale:** Responsive sizing with rem units

---

## ⚙️ Configuration

### Proxy Configuration (`proxy.conf.json`)

```json
{
  "/api": {
    "target": "http://localhost:5020",
    "secure": false,
    "changeOrigin": true
  }
}
```

### Environment Configuration (`environment.development.ts`)

```typescript
export const environment = {
  production: false,
  apiBaseUrl: '/api'
};
```

---

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start development server on port 4200 |
| `npm run build` | Build production bundle to `dist/` |
| `npm run watch` | Build in watch mode for development |
| `npm test` | Run unit tests with Vitest |

---

## 📦 Key Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `@angular/core` | ^21.2.0 | Core framework |
| `@angular/forms` | ^21.2.0 | Reactive forms & validation |
| `@angular/router` | ^21.2.0 | Client-side routing |
| `rxjs` | ~7.8.0 | Reactive programming |
| `typescript` | ~5.9.2 | Type safety |

---

## 📄 License

This project is developed as part of the Enhanzer software engineering assessment.
