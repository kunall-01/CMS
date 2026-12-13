# React + Vite Project Structure Standard

Official folder structure and coding rules for every React + Vite project we build. Written for developers and AI agents.

**Stack:** React 18+, TypeScript (strict), Vite, Tailwind CSS, shadcn/ui, Lucide icons, React Bits (animated components), React Router, TanStack Query, Zustand, Zod, React Hook Form, i18next, Sonner (toasts).

---

## Starter prompt (paste at the start of an AI session)

> Follow `ReactViteStructure.md` exactly. Stack: React + Vite + TypeScript + Tailwind + shadcn/ui + Lucide + React Bits. Layering is `page -> hook -> repository/service -> model`; components never call `fetch`, Firebase or `localStorage` directly. Put every new file where the decision table says and never create a new top-level folder under `src/`. Use design tokens and i18n keys, no hardcoded colors, strings or URLs. If code already exists, migrate it using "Converting existing code" without changing behavior.

---

## 1. Architecture at a glance

```
router (routes.ts)  ->  features/<feature>/pages        UI composition only
                              |
                              v
                        features/<feature>/hooks        state + logic (TanStack Query + Zustand)
                              |
                              v
                data/repositories   (database / SDK)    data/services (REST clients)
                              |
                              v
                        data/models                     Zod schema + types + mappers
```

One user action: `Page (click)` -> `hook action` -> `repository / service` -> `model.fromApi` -> `query cache / store update` -> `React re-render`.

Dependency direction is one-way: `features -> data -> lib`. `data/` and `lib/` never import from `features/`. `components/ui` and `components/shared` never import from `features/`.

---

## 2. Folder structure

```
project-root/
├── index.html
├── vite.config.ts               # alias "@" -> src, env prefix VITE_
├── tsconfig.json  tsconfig.app.json  tsconfig.node.json
├── components.json              # shadcn/ui config (aliases point into src/components, src/lib)
├── eslint.config.js  .prettierrc  .env.example
├── public/                      # copied as-is: favicon, manifest, robots, large static images
├── tests/                       # mirrors src/ paths
└── src/
    ├── main.tsx                 # createRoot + <App />
    ├── app/
    │   ├── app.tsx              # RouterProvider + global overlays (network, update banner)
    │   ├── providers/
    │   │   ├── app-providers.tsx        # composes all providers
    │   │   ├── query-provider.tsx
    │   │   ├── theme-provider.tsx
    │   │   └── i18n-provider.tsx
    │   ├── layouts/
    │   │   ├── main-layout.tsx          # shell with navigation
    │   │   └── auth-layout.tsx
    │   └── router/
    │       ├── routes.ts                # ROUTES constants (single source of paths)
    │       ├── app-router.tsx           # createBrowserRouter, lazy() pages
    │       └── protected-route.tsx
    ├── features/
    │   └── <feature>/
    │       ├── pages/
    │       │   └── <page-name>/
    │       │       ├── <page-name>.page.tsx
    │       │       └── components/      # used ONLY by this page, grouped by role
    │       │           ├── sections/  sheets/  headers/  banners/  forms/  cards/
    │       ├── components/              # shared by several pages of THIS feature
    │       ├── hooks/                   # use-<name>.ts  (queries, mutations, page logic)
    │       ├── store/                   # <name>.store.ts  (Zustand, UI state only)
    │       ├── schemas/                 # <name>.schema.ts (Zod form schemas)
    │       └── index.ts                 # public exports of the feature
    ├── data/
    │   ├── models/<domain>/<name>.model.ts
    │   ├── repositories/<domain>/<name>.repository.ts
    │   └── services/
    │       ├── http-client.ts           # base fetch wrapper
    │       └── <provider>/
    │           ├── endpoints.ts
    │           └── <name>.service.ts
    ├── services/                        # platform integrations, not business data
    │   ├── firebase/  (firebase-client.ts, analytics.ts)
    │   └── payment/   (payment-service.ts, razorpay-service.ts, index.ts)
    ├── components/
    │   ├── ui/                          # shadcn/ui primitives (generated, keep close to upstream)
    │   ├── shared/                      # our reusable components used by 2+ features, by kind
    │   │   ├── buttons/  inputs/  cards/  banners/  profile/  policy/
    │   │   └── feedback/                # skeleton, empty-state, error-state, loader
    │   └── animations/
    │       ├── react-bits/              # vendored React Bits components (do not edit)
    │       └── <name>.tsx               # our wrappers that add reduced-motion + tokens
    ├── hooks/                           # global, feature-agnostic hooks (use-debounce, use-media-query)
    ├── lib/
    │   ├── utils.ts                     # cn() and tiny generic helpers
    │   ├── constants/  exceptions/  formatters/  validators/  storage/  helpers/
    ├── config/
    │   ├── env.ts                       # Zod-validated import.meta.env
    │   └── query-client.ts
    ├── i18n/
    │   ├── config.ts
    │   └── locales/  (en.json, hi.json, hinglish.json)
    ├── styles/
    │   └── globals.css                  # Tailwind import, @theme tokens, shadcn CSS variables
    ├── assets/
    │   ├── animations/  fonts/  icons/  images/  svg/
    │   └── content/<page-or-feature>/   # large illustrative/marketing images
    └── types/                           # global.d.ts, env.d.ts
```

---

## 3. Worked example: the Kundli feature

```
src/features/kundli/
├── pages/
│   └── kundli/
│       ├── kundli.page.tsx
│       └── components/
│           ├── sections/   chart/  overview/  dasha/  gochar/  ashtakvarga/  sade-sati/
│           ├── ai/         prashna/
│           └── common/     # kundli-only tab bar, chip tab, expandable card
├── hooks/
│   ├── use-kundli.ts              # useQuery -> kundliService.fetch
│   └── use-kundli-ai.ts           # chat mutation + message list
├── store/kundli.store.ts          # selected chart tab, selected profile id
├── schemas/birth-details.schema.ts
└── index.ts
src/data/models/explore/kundli.model.ts
src/data/services/astro-backend/(endpoints.ts, kundli.service.ts)
src/data/repositories/profile/profile.repository.ts      # saved charts
src/app/router/routes.ts                                  # ROUTES.kundli = "/kundli"
```

Other feature folders in this product: `auth`, `home`, `shop` (cart, orders, order-details), `profile`, `reports`, `settings`, `notifications`.

---

## 4. Layer rules

### 4.1 `app/`
- `routes.ts` is the only place route paths are written. Everything else imports `ROUTES`.
- `app-router.tsx` lazy-loads every page (`lazy(() => import(...))`) so each page is its own chunk. Group routes under `main-layout` and `auth-layout`. Guard private routes with `protected-route.tsx`.
- Providers are composed once in `app-providers.tsx`.

### 4.2 `data/models`
- The Zod schema is the source of truth: `export const kundliSchema = z.object({...}); export type Kundli = z.infer<typeof kundliSchema>;`
- Provide `fromApi(raw)` (parses and maps) and `toApi(model)` when the backend shape differs. Parse every API response; never trust raw JSON in components.

### 4.3 `data/repositories`
- Own reads/writes to the database (Firebase or similar). Grouped by domain.
- Catch SDK errors and rethrow an `AppError` (from `lib/exceptions`) with a short, user-readable message.
- Batch writes must be chunked (Firestore allows 500 operations per batch; use 400).

### 4.4 `data/services`
- One folder per external provider. Endpoint paths are constants in `endpoints.ts`.
- `http-client.ts` sets shared headers (API key, `Accept-Language`), checks `response.ok` before calling `json()`, throws `AppError` on failure, and attaches language and user settings for endpoints that depend on them.
- In a Vite app every `VITE_*` value is public. Never place a private secret there; call a small server or proxy that holds it.

### 4.5 `features/<feature>/hooks`
- The "controller" of a page: composes TanStack Query and the feature store, returns `{ data, isLoading, error, actions }`.
- Server data lives in TanStack Query. UI-only state (selected tab, draft, chat messages) lives in Zustand. Never copy server data into a store.
- Forms use React Hook Form + a Zod schema from `schemas/`.

### 4.6 `features/<feature>/pages`
- Composition only. Subscribe to the smallest possible slice: `useKundliStore((s) => s.tab)`, not the whole store.
- Every data view handles three states: skeleton while loading, empty state when there is no data, friendly error state.

### 4.7 `components/`
- `ui/`: shadcn/ui primitives added with the CLI. Change design through tokens and variants, not by rewriting the file.
- `shared/`: our reusable components, grouped by kind. A component moves here the moment a second feature needs it.
- `animations/react-bits/`: vendored React Bits code. Never edit it; wrap it in `animations/<name>.tsx` to add `prefers-reduced-motion` handling and token colors.
- Icons: `lucide-react` only, imported by name (`import { Star } from "lucide-react"`). Custom brand SVGs live in `assets/icons` or `assets/svg`.

### 4.8 Styling (Tailwind + tokens)
- All colors, radii, spacing scale and fonts are tokens in `styles/globals.css` (`@theme` and shadcn CSS variables). Components use token classes (`bg-primary`, `text-muted-foreground`), never raw hex or arbitrary values like `bg-[#FFEFD9]`.
- Merge classes with `cn()` from `lib/utils.ts`. Build variants with `cva`.
- Dark mode uses the `dark` class; both themes are defined in the token file.

### 4.9 `i18n`
- Keys are `area.section.name`, lowercase snake_case (`common.cancel`, `kundli.ai.title`). Placeholders always `{{name}}`.
- Every key exists in `en`, `hi` and `hinglish`. A parity test fails the build when a language is missing a key.

### 4.10 `assets`
- `animations/` Lottie JSON. `fonts/` font files. `icons/` UI icons. `images/` brand and app-level images. `svg/` decorative SVG. `content/<page>/` large illustrative images named after the page that shows them.
- Prefer `.webp` and `.svg`. Import assets from code so Vite hashes them; put only true static files in `public/`.

---

## 5. Naming rules

- Folders and files: `kebab-case`. Component exports: `PascalCase`. Hooks: `use-<name>.ts` exporting `useName`.
- Suffixes: `.page.tsx`, `.section.tsx`, `.store.ts`, `.schema.ts`, `.model.ts`, `.repository.ts`, `.service.ts`.
- Folder vocabulary is fixed and plural for groups: `pages/`, `components/`, `hooks/`, `models/`, `repositories/`, `services/`. Do not mix in `views`, `screens`, `containers`, `helpers` alternatives.
- Path alias `@/` maps to `src/`. Use it for cross-folder imports; relative imports only inside one feature. Import a feature through its `index.ts`, not its internals.
- Spell names correctly. A file name becomes permanent once imported in many places.
- No barrel `index.ts` in `components/ui`; import shadcn components from their file.

---

## 6. Where does new code go? (decision table)

| I am adding... | It goes in |
|---|---|
| A new page | `features/<f>/pages/<name>/<name>.page.tsx` + entry in `app/router/app-router.tsx` + constant in `app/router/routes.ts` |
| UI used only by that page | `features/<f>/pages/<name>/components/<role>/` |
| UI shared by pages of one feature | `features/<f>/components/` |
| UI shared by 2+ features | `components/shared/<kind>/` |
| A shadcn primitive | `npx shadcn@latest add <name>` -> `components/ui/` |
| An animated effect | `components/animations/react-bits/` (vendored) + wrapper in `components/animations/` |
| Page logic, queries, mutations | `features/<f>/hooks/use-<name>.ts` |
| UI-only state | `features/<f>/store/<name>.store.ts` |
| A form and its validation | `features/<f>/schemas/<name>.schema.ts` + React Hook Form in the page |
| A database read/write | `data/repositories/<domain>/<name>.repository.ts` |
| A REST call | `data/services/<provider>/<name>.service.ts` + path in `endpoints.ts` |
| A data shape | `data/models/<domain>/<name>.model.ts` |
| Color, radius, font size | `styles/globals.css` tokens |
| A user-visible string | `i18n/locales/en.json`, `hi.json`, `hinglish.json` (same key) |
| An env value | `.env` + validated in `config/env.ts` (never a private secret) |
| Firebase / analytics / payment wiring | `services/<area>/` |
| A small pure function | `lib/helpers`, `lib/formatters`, `lib/validators` |
| A route path | `app/router/routes.ts` |
| An image / icon / animation file | matching `src/assets/` folder |

---

## 7. Patterns to copy

Hook (page controller):

```ts
export function useKundli(profileId: string) {
  const tab = useKundliStore((s) => s.tab);
  const query = useQuery({
    queryKey: ["kundli", profileId],
    queryFn: () => kundliService.fetch(profileId),
  });
  return { tab, ...query };
}
```

Page states:

```tsx
if (isLoading) return <KundliSkeleton />;
if (error) return <ErrorState error={error} onRetry={refetch} />;
if (!data) return <EmptyState messageKey="kundli.empty" />;
return <KundliChart data={data} />;
```

Route registration:

```ts
// routes.ts
export const ROUTES = { home: "/", kundli: "/kundli", order: (id: string) => `/orders/${id}` } as const;
// app-router.tsx
{ path: ROUTES.kundli, lazy: () => import("@/features/kundli/pages/kundli/kundli.page") }
```

---

## 8. Converting existing code

Use this when a project already has code and must adopt the structure. Change locations and names only; do not change behavior in the same commit.

1. **Inventory**: list every file and tag it: page, component, hook, store, model, API call, helper, asset.
2. **Create the empty skeleton** from section 2.
3. **Move by tag**, one feature at a time:
   - page files -> `features/<f>/pages/<name>/`
   - components used once -> that page's `components/<role>/`; used by several pages -> `features/<f>/components/`; used by several features -> `components/shared/<kind>/`
   - inline `fetch` / SDK calls inside components -> extract into `data/services` or `data/repositories`
   - `useEffect` + `useState` data loading -> `features/<f>/hooks` with TanStack Query
   - global/context state -> Zustand store (UI state) or Query (server state)
   - hardcoded strings -> `i18n` keys; hardcoded colors -> tokens
4. **Rename** to `kebab-case` and the suffix rules in section 5, fix imports to the `@/` alias.
5. **Run** `tsc --noEmit`, lint and tests after each feature; commit per feature.
6. **Stop and ask** if a file does not clearly fit a tag; do not invent a new folder.

---

## 9. New-feature checklist

1. Model (Zod schema + `fromApi`) exists.
2. Service or repository method exists and throws `AppError`.
3. Hook exposes data, loading, error and actions; UI-only state is in a store.
4. Page shows skeleton, empty and error states.
5. Page is lazy-loaded in `app-router.tsx`; path added to `routes.ts`.
6. Strings added to all three locale files; parity test passes.
7. No hardcoded colors, strings or URLs; no private secret in `VITE_*`.
8. Components used by a second feature were moved to `components/shared/`.
9. `tsc --noEmit`, lint and tests pass.
