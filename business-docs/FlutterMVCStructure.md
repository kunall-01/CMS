# Flutter MVC + GetX Architecture Standard

Official folder-structure and layering standard for this codebase and every future Flutter project we build. It is written to be read by both developers and AI agents.

Stack this standard assumes: Flutter, GetX (state + DI + routing), Firebase (Auth / Firestore / Storage / Messaging), a REST backend via `http`, Hive for local storage, `flutter_dotenv` for secrets.

---

## Starter prompt (paste at the start of an AI session)

> Follow `FlutterMVCStructure.md` exactly. Stack: Flutter + GetX (`GetxController`, `.obs`, `Obx`, `Bindings`, `GetPage`). Layering is `screen -> controller -> repository/service -> model`; widgets never call Firestore, `http` or Hive directly. Put every new file where the decision table says and never create a new top-level folder under `lib/app/`. Keep shared colors used more than three times in `utils/constants/app_colors.dart`; keep colors used three times or fewer beside the consuming screen or widget. Use `utils/constants` and `utils/localization` for shared sizes, styles, strings and endpoints. Use `Obx` only around the smallest subtree that reads an `.obs` value. If code already exists, migrate it using "Converting existing code" without changing behavior.

---

## 0. Instructions for AI agents

When you create, move or review code in a Flutter project that follows this standard:

1. Put every new file in the folder given by the decision table in section 5. Never invent a new top-level folder under `lib/app/`.
2. A screen never talks to Firestore, `http` or Hive directly. It talks to a controller. A controller talks to a repository or service. Only repositories and services touch the outside world.
3. Keep colors used more than three times in `utils/constants/app_colors.dart`; keep colors used three times or fewer beside the consuming screen or widget. Do not hardcode sizes, shared text styles, strings or endpoints in a widget; use `utils/constants/`, `utils/theme/`, `utils/localization/`.
4. Reuse before creating: search `utils/widgets/` and the feature's own `widgets/` before writing a new widget.
5. Follow the naming rules in section 7. Do not copy any item listed in section 10 (known deviations); those are legacy mistakes.
6. Finish every new feature with the checklist in section 11.

---

## 1. Architecture at a glance

```
                 routes/app_routes.dart
                        |  (GetPage: name + page + binding)
                        v
   bindings/  ----->  features/<feature>/controllers   <----- state (.obs), business logic
   (DI)                 ^                    |
                        |                    v
        features/<feature>/screens     data/repositories   (Firestore / storage CRUD)
        features/<feature>/widgets     data/services       (REST / external API clients)
        (pure UI, Obx only)                  |
                                             v
                                       data/models         (typed data, fromJson / toJson)

   services/   platform infrastructure (firebase, payment)   used by controllers + main.dart
   utils/      shared, feature-agnostic: constants, theme, localization, helpers, shared widgets
   assets/     images, icons, fonts, animations
```

Data flow for one user action:

`Screen (tap)` -> `Controller method` -> `Repository / Service call` -> `Model.fromJson` -> `Controller updates .obs` -> `Obx rebuilds Screen`.

Dependency direction is one-way: `features -> data -> utils`. `data` and `utils` must never import from `features`. (Known exceptions are listed in section 10.)

---

## 2. Canonical structure (generic template)

Use this for every new project. Replace `<feature>` and `<domain>` with real names.

```
lib/
├── main.dart                          # init (dotenv, Hive, Firebase, Crashlytics) + GetMaterialApp
└── app/
    ├── bindings/
    │   ├── initial_binding.dart       # global, permanent controllers (auth repo, network, language, theme size)
    │   └── <domain>/
    │       └── <name>_binding.dart    # per-route lazyPut of that screen's controllers
    ├── routes/
    │   └── app_routes.dart            # route name constants + GetPage list
    ├── data/
    │   ├── models/
    │   │   └── <domain>/<name>_model.dart
    │   ├── repositories/
    │   │   └── <domain>/<name>_repository.dart
    │   └── services/
    │       └── <provider>/<name>_service.dart     # REST clients, notification, OTP, update check
    ├── services/                      # platform infrastructure (not business data)
    │   ├── firebase/                  # firebase_options, analytics wrapper
    │   └── payment/                   # abstract service + mobile/web implementations + factory
    ├── features/
    │   └── <feature>/
    │       ├── controllers/           # GetxController classes
    │       ├── screens/               # one file per full page (+ nested sub-page folders)
    │       │   └── <screen_name>/
    │       │       ├── <screen_name>_screen.dart
    │       │       └── widgets/       # widgets used ONLY by this screen, grouped by role
    │       │           ├── sections/
    │       │           ├── bottom_sheets/
    │       │           └── ...
    │       └── widgets/               # widgets shared by several screens of THIS feature only
    └── utils/
        ├── constants/                 # colors, sizes, text styles, config (.env), enums, static links
        ├── exceptions/                # typed exception -> friendly message mappers
        ├── formatters/
        ├── helper/                    # small stateless helpers (loaders, debounce, search index)
        ├── localization/              # app_translations + strings_<lang>.dart per language
        ├── storage/                   # Hive wrapper
        ├── theme/                     # ThemeData
        ├── validators/
        └── widgets/                   # shared UI used by 2+ features, grouped by kind
            ├── buttons/  inputs/  common/  banners/  images/  profile/  policy/  shimmer/

assets/
├── animations/    # Lottie .json
├── content/       # large illustration / marketing images, one sub-folder per screen or feature
├── fonts/
├── icons/         # small UI icons (.svg / .webp)
├── images/        # brand: logo, avatar, app-level images
└── svg/           # decorative / layout SVGs
```

---

## 3. How this project actually looks (real, current)

Only the top three levels plus one worked example. Do not list every file here; that is what made the previous version of this document go stale.

```
lib/app/
├── bindings/
│   ├── initial_binding.dart
│   ├── navigation_binding.dart
│   ├── auth/ home/ order/ profile/           # home/ holds category, home, kundli, match_making, shorts bindings
├── routes/app_routes.dart
├── data/
│   ├── models/        cart/ explore/ feedback/ home/ profile/ QuestionModel/  + a few loose models
│   ├── repositories/  authentication/ home/ orders/ + coupon_repository.dart
│   ├── services/      astrovedansh_backend/ notification/ otp_authentication/ payment/ update/ widget/
│   └── places_location/places_repository.dart
├── services/          firebase/ payment/
├── features/          authentication/ external_web/ home/ network/ personalization/ reports/ shop/ update/
└── utils/             constants/ exceptions/ formatters/ helper/ localization/ storage/ theme/ validators/ widgets/
```

Worked example, the Kundli feature end to end:

```
bindings/home/kundli_binding.dart                    # lazyPut KundliController, KundliAiController, PrashnaController
routes/app_routes.dart                               # AppRoutes.kundli = '/kundli' -> KundliScreen + KundliBinding
features/home/controllers/explore/kundli_controller.dart
features/home/screen/explore/kundli/kundli_screen.dart
features/home/screen/explore/kundli/widgets/
    ├── chart/  overview/  dasha/  gochar/  ashtakvarga/  sade_sati/  ai/  prashna/   # one folder per section
    └── common/                                       # kundli-only tab bar, chip tab, expandable card
data/models/explore/kundli_model.dart                # typed chart data
data/services/astrovedansh_backend/astrovedanshapi.dart   # POST /api/v1/explore/kundli
data/repositories/authentication/auth_repository.dart     # Firestore cache of saved charts
```

Cross-cutting features (`network`, `update`) own an overlay widget that `main.dart` wires into `GetMaterialApp.builder`, so they work on every route without being on any route.

---

## 4. Layer rules

### 4.1 `bindings/`
- `initial_binding.dart` registers only what must exist before the first frame: auth repository, network, app-update, language, ayanamsa/node-type settings, font-size. Use `permanent: true` for those.
- Every routed screen gets a `<name>_binding.dart` inside `bindings/<domain>/` that does `Get.lazyPut(() => XController())`. Group by domain, not by feature name.
- A binding is the only place controllers are constructed. Do not `Get.put` a controller from inside another controller or a widget (see section 10).

### 4.2 `routes/`
- One file, `AppRoutes`: `static const String` route names (kebab-case paths) followed by `static final routes = [GetPage(name, page, binding, transition)]`.
- Pass typed arguments through `Get.arguments` and check the type (`is ProfileModel`) before use.

### 4.3 `data/models/`
- Grouped by domain folder. One class per file, file named `<thing>_model.dart`.
- Every model has: typed final/mutable fields, `fromJson` / `fromSnapshot`, `toJson`, `empty()` factory, and `copyWith` when it is edited.
- Models hold no business logic beyond small derived getters (e.g. `formattedDate`).

### 4.4 `data/repositories/`
- Own reads/writes to Firestore and other storage. Grouped by domain.
- Shape: `class XRepository extends GetxController { static XRepository get instance => Get.find(); ... }`.
- Wrap every call in `try/catch` and convert `FirebaseException` / `PlatformException` through `utils/exceptions/` into a short, user-readable `String` that is thrown to the controller.
- Batch writes must be chunked (Firestore limit is 500 operations per batch; we use 400).

### 4.5 `data/services/`
- One folder per external provider. Example: `astrovedansh_backend/astrovedanshapi.dart` is a singleton REST client.
- REST client rules: one `http.Client`, endpoint paths as `static const` strings at the top, a single `_headers` getter (api key, `Accept-Language`), check `statusCode` before decoding the body, send the user's language and calculation settings on every request that depends on them.
- Secrets come from `utils/constants/app_config.dart` (`.env` via `flutter_dotenv`). Never inline a key.

### 4.6 `services/` (top level)
- Platform infrastructure that is not tied to one data domain: Firebase setup and analytics, payments.
- Payments show the standard pattern for platform differences: an abstract `payment_service.dart`, `mobile_` and `web_` implementations, and a factory chosen by conditional import (`payment_service_locator_io.dart` / `_web.dart`), not by `kIsWeb` branches in feature code.

### 4.7 `features/<feature>/`
- `controllers/`: `GetxController` subclasses. State is `.obs`; expose `isLoading` separately from "list is empty" so the UI can show a shimmer while loading and an empty state after. Controllers own their own `TextEditingController`, `ScrollController`, `FocusNode` and dispose them in `onClose()`.
- `screens/` (or `views/`): pure UI. Prefer `StatelessWidget` (or `GetView<T>`). A screen needs `StatefulWidget` only for things a controller cannot own, such as an `AnimationController` tied to the widget tree.
- Wrap only the smallest subtree in `Obx`, never a whole screen.
- `widgets/` under a screen holds pieces used only by that screen. Anything reused across screens of the same feature moves to `features/<feature>/widgets/`. Anything reused across features moves to `utils/widgets/`.

### 4.8 `utils/`
| Folder | Holds |
|---|---|
| `constants/` | `app_colors_new.dart`, `app_sizes.dart`, `app_text_styles.dart`, `app_config.dart`, `app_constants.dart` (storage keys), `enum.dart`, `config_link.dart` |
| `exceptions/` | `firebase_exceptions.dart`, `platform_exceptions.dart`, `format_exceptions.dart` |
| `formatters/` | date, currency, phone formatting |
| `helper/` | loaders/snackbars, debounce, in-memory search index; small and stateless |
| `localization/` | `app_translations.dart` + `strings_en.dart`, `strings_hi.dart`, `strings_hinglish.dart` |
| `storage/` | `hive_storage.dart` (single wrapper; no direct `Hive.box` calls elsewhere) |
| `theme/` | `app_theme.dart` |
| `validators/` | form validators |
| `widgets/` | shared UI by kind: `buttons/`, `inputs/`, `common/`, `banners/`, `images/`, `profile/`, `policy/`, `shimmer/` |

### 4.9 `assets/`
- `animations/` Lottie `.json` only. `fonts/` font files. `icons/` small UI icons. `images/` brand/app-level images. `svg/` decorative SVG.
- `content/<screen_or_feature>/` for large illustrative or marketing images; the folder name matches the screen that shows them (`onboarding`, `reports`, `numerology`, `home`).
- Prefer `.webp` for raster images and `.svg` for vector. Names are `snake_case`. Declare each folder in `pubspec.yaml` `assets:`.

---

## 5. Where does new code go? (decision table)

| I am adding... | It goes in |
|---|---|
| A new full page | `features/<feature>/screens/<name>/<name>_screen.dart` and a route in `routes/app_routes.dart` |
| A piece of UI used by only that page | `.../<name>/widgets/<role>/` (`sections`, `bottom_sheets`, `headers`, `banners`, `forms`, `items`, `pages`, `status`, `summary`, `drawer`, `settings`) |
| UI reused by several pages of one feature | `features/<feature>/widgets/` |
| UI reused by 2+ features | `utils/widgets/<kind>/` |
| Screen state or business logic | `features/<feature>/controllers/<name>_controller.dart` + registration in a binding |
| A Firestore collection read/write | `data/repositories/<domain>/<name>_repository.dart` |
| A call to a REST API | `data/services/<provider>/<name>_service.dart` (endpoint constant + method) |
| A data shape | `data/models/<domain>/<name>_model.dart` |
| A shared color (more than three usages), size, text style | `utils/constants/` |
| A user-visible string | all three `utils/localization/strings_*.dart` files, same key |
| A secret or base URL | `.env` + a getter in `utils/constants/app_config.dart` |
| Firebase / payment / platform wiring | `services/<area>/` |
| A tiny pure function | `utils/helper/` (or `formatters/`, `validators/`) |
| An image / icon / animation | the matching `assets/` folder, then `pubspec.yaml` |

---

## 6. Patterns worth copying

Controller skeleton:

```dart
class XController extends GetxController {
  static XController get instance => Get.find();

  final _repo = Get.find<XRepository>();
  final isLoading = false.obs;
  final items = <XModel>[].obs;
  final searchController = TextEditingController();

  @override
  void onInit() {
    super.onInit();
    load();
  }

  Future<void> load() async {
    try {
      isLoading.value = true;
      items.assignAll(await _repo.getAll());
    } catch (e) {
      Loaders.errorSnackBar(title: 'common.error'.tr, message: e.toString());
    } finally {
      isLoading.value = false;
    }
  }

  @override
  void onClose() {
    searchController.dispose();
    super.onClose();
  }
}
```

Route + binding:

```dart
GetPage(name: AppRoutes.x, page: () => const XScreen(), binding: XBinding());
class XBinding extends Bindings {
  @override
  void dependencies() => Get.lazyPut<XController>(() => XController());
}
```

Loading UI: `if (controller.isLoading.value) return const SomeShimmer(); if (items.isEmpty) return const EmptyState();`. Shimmer skeletons live in `utils/widgets/shimmer/` and use theme colors, not grey.

Localization: keys are `area.section.name` in lowercase snake_case (`common.cancel`, `kundli.ai.title`). Placeholders use GetX `@param` syntax with `trParams`. Every key must exist in `en`, `hi` and `hinglish`; a parity test should fail when one language is missing a key.

---

## 7. Naming rules (canonical)

- Folders and files: `snake_case`, always. No `PascalCase` or `camelCase` folders.
- Suffixes: `_screen.dart`, `_controller.dart`, `_binding.dart`, `_repository.dart`, `_service.dart`, `_model.dart`, `_section.dart`, `_bottom_sheet.dart`, `_widget.dart`.
- Folder vocabulary is fixed and plural for groups: `controllers/`, `screens/`, `widgets/`, `models/`, `repositories/`, `services/`. Use exactly these; do not mix `controller` / `screens` / `views` / `widget`.
- Class names are `PascalCase` and match the file (`kundli_controller.dart` -> `KundliController`).
- Spell words correctly. File names are permanent once imported in 20 places.
- Imports: `package:` imports for anything crossing feature/layer boundaries; relative imports only inside the same feature folder.

---

## 8. Widget placement in one line

One screen -> `screens/<name>/widgets/`. Several screens, one feature -> `features/<feature>/widgets/`. Several features -> `utils/widgets/<kind>/`. Never leave loose files directly in a `widgets/` folder; group them into a role folder.

---

## 9. Testing and docs

- `test/` mirrors `lib/app/` paths. This repo does not have a `test/` folder yet; new projects should add one from day one with, at minimum, a localization parity test (every key present in every language) and tests for pure helpers/validators.
- Project-level docs live in `docs/` (context, hand-off) and in the repo root for cross-cutting specs (`API_APP_ENDPOINTS.md`, `razorpay_flow.md`). Keep this file current when the structure changes.
- Deployment helpers (`build.sh`, `deploy.sh`, `render.yaml`, `nginx.conf`) stay at the repo root.

---

## 10. Converting existing code

Use this when a project already has code and must adopt the structure. Change locations and names only; do not change behavior in the same commit.

1. **Inventory**: list every file and tag it: screen, widget, controller, binding, model, repository, service, helper, asset.
2. **Create the empty skeleton** from section 2.
3. **Move by tag**, one feature at a time:
   - screens -> `features/<f>/screens/<name>/`
   - widgets used once -> that screen's `widgets/<role>/`; used by several screens -> `features/<f>/widgets/`; used by several features -> `utils/widgets/<kind>/`
   - Firestore / `http` / Hive calls inside widgets or controllers -> `data/repositories` or `data/services`
   - `StatefulWidget` that only holds `TextEditingController` / `FocusNode` / `ScrollController` -> move them into the controller (create in the field, dispose in `onClose`) and make the widget a `StatelessWidget`
   - `setState` / `ValueNotifier` state -> `.obs` in a controller with `Obx` on the smallest subtree
   - controllers created with `Get.put` in widgets or other controllers -> register in a binding with `Get.lazyPut`
   - shared colors used more than three times -> `utils/constants/app_colors.dart`; less-used colors stay beside their consuming widget; strings/endpoints -> `utils/localization`, `AppConfig`
4. **Rename** to `snake_case` with the suffix rules in section 7; fix imports.
5. **Run** `flutter analyze` and the tests after each feature; commit per feature.
6. **Stop and ask** if a file does not clearly fit a tag; do not invent a new folder.

Known legacy deviations to fix when you touch them (do NOT replicate):

These exist because of history. New code must follow sections 2 to 8; fix them opportunistically with `git mv` plus an import update in the same commit.

| Deviation | Canonical form |
|---|---|
| Folder is `features/Shop/` on disk on some machines (git tracks `shop`; imports use `shop`) | `features/shop/`. On macOS rename with `git mv Shop shop_tmp && git mv shop_tmp shop` |
| Mixed folder names `controller/` and `controllers/`, `screen/` and `screens/` and `views/`, `widget/` and `widgets/` | `controllers/`, `screens/`, `widgets/` |
| `data/models/QuestionModel/` (PascalCase) | `data/models/question/` |
| `authentication/screens/auth/views/userDetails/` (camelCase) | `user_details/` |
| Misspelled or oddly cased files: `quations_*`, `catagorory_repository`, `banner_reposotory`, `quetion_model`, `kpNadi_model`, `variefyNow_OTP_auth`, `notification_Dialogbox` | correct spelling, `snake_case` |
| Loose models directly in `data/models/` (`category.dart`, `coupon_model.dart`, ...) | inside a domain folder |
| Repositories created with `Get.put(...)` inside controllers instead of bindings | register in a binding, `Get.find` in the controller |
| `data/` importing from `features/` (e.g. the API client reads `AyanamsaController`) | pass values in as parameters |
| Asset names with capitals (`PerfectCareer.webp`, `AV_Logo.webp`) | `snake_case` |
| Two "services" locations (`data/services` and `services`) | keep the split: `data/services` = clients for external data APIs; `services/` = platform infrastructure |
