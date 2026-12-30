# @kanso-protocol/ui

## 5.21.3

### Patch Changes

- Keep hover popovers open across the trigger/panel gap with an invisible hit area that follows placement flips and repositioning. Close after pointer leave when focus came from a mouse click, while retaining keyboard-visible focus and pointer presence during focus changes.

## 5.21.2

### Patch Changes

- ef03b90: Add Select keyboard navigation with ArrowUp, ArrowDown, Home, and End. Enter and Space confirm the active enabled option, Escape cancels navigation, and Tab closes the popup without trapping focus. Expose the active option through combobox ARIA attributes, scroll it into view, and preserve single and multiple ControlValueAccessor behavior.

## 5.21.1

### Patch Changes

- 9ad37d0: Keep hover popovers open across the trigger and panel, support focus interaction, and cancel delayed listeners on close. Activate menu items with Enter and Space. Flip and constrain select dropdowns at viewport edges and remove portaled panels when their component is destroyed.

## 5.21.0

### Minor Changes

- 8dacd3e: Support native Kanso components in Angular 18 starting at 18.0.0. Compile the published library with Angular 18.0 in partial-Ivy mode and support Angular 21 consumers with the same package.

## 5.20.0

### Minor Changes

- 7d17f40: Follow-up to the #49–#64 batch, reported after integrating 5.19.0:
  - Dark theme: `border.strong` (gray-300) sat one step below the already-fixed `border.default`, collapsing the emphasis ordering and — via kp-textarea/kp-time-picker's scrollbar-thumb color — leaving the custom scrollbar thumb nearly invisible. Raised to gray-500.
  - New opt-in utility, `@kanso-protocol/ui/styles/scrollbar.css`: extracts kp-textarea's thin-scrollbar recipe into a `.kp-scrollbar-thin` class any consumer can apply to a dialog/drawer body, table wrapper, or the page itself, instead of only kp-textarea and kp-time-picker having the matching look.

  Fixes #68, #69.

## 5.19.0

### Minor Changes

- 094081d: Sixteen fixes/additions reported from a production integration, filed as GitHub issues #49–#64 and fixed in one pass:

  **New surface (minor):**
  - `kp-table`: `selectOnRowClick` (default `true`), `rowKey` for identity-based selection instead of object-reference matching, `showHeader`.
  - `kp-card`: `[kpCardHeaderLeading]`, `[kpCardTitle]`, `[kpCardDescription]` projectable header slots (same fallback-content pattern as `kp-page-header`'s `[kpPageHeaderTitle]`).
  - `kp-banner`: `variant="inline"` for banners dropped into page content instead of pinned under the app Header.
  - Icon set: added `eye`, `eye-off`, `key`, `arrow-right`, `heartbeat`.

  **Bug fixes (patch-level, bundled into this minor since they ship together):**
  - `kp-table`: a non-sortable column's header rendered inside a `<button disabled>`, which swallows pointer events on anything projected into a custom `kpTableHeader` template (e.g. a hand-built select-all checkbox) — non-sortable headers now render a plain `<div>`. `column.width` now also applies to `<td>`, not just `<th>`.
  - `kp-tooltip`: the arrow kept its pre-flip shape after `computeOverlayPosition` picked the opposite side near a viewport edge (`ComponentRef.instance` assignment + `markForCheck()` doesn't mark an `OnPush` component's own view dirty — switched to `setInput`). Also: border color created a visible seam across the arrow's base (now aliases `tooltip.bg`).
  - `kp-dialog` / `kp-banner` / `kp-drawer` / `kp-card` / `kp-empty-state` / `kp-page-header`: a static `title="…"` leaked onto the host as a native HTML attribute, triggering the browser's tooltip over the whole element.
  - `kp-checkbox` / `kp-radio`: the empty (unchecked, enabled) box/dot had no background at all (transparent) — token was only ever set by the disabled/checked/error branches. `kp-checkbox`: label inherited the host's `line-height: 1`, clipping glyphs and producing a spurious 1px scrollbar in `kp-dialog`; box now aligns to the label's first line. `kp-radio`: hover border pulled from a different token family than rest, stranding it when the checkbox border tokens were recolored.
  - `kp-banner`: `showClose` defaulted to `true` but the close button only emitted an output — nothing hid the banner. It now hides itself and still emits `close` for persisting the dismissal.
  - `kp-date-picker` / `kp-time-picker`: held a minimum width (a fixed `200px` on time-picker; missing `min-width: 0` on date-picker) that refused to shrink in a grid/flex cell — overflowed a two-column "Date | Time" form row.
  - Dark theme: `border.default`, `checkbox.border.rest`, the neutral outline button's border, and `badge.neutral.outline.border` all sat within one gray stop of the elevated surfaces they outline — some (`dialog.divider`) resolved to the exact same hex as the panel background, making dividers/borders in `kp-card`, `kp-dialog`, `kp-drawer`, `kp-checkbox`, and the neutral outline button invisible. Also aliased `divider.line`, `tabs.track-border`, and `dialog.divider` to `color.border.default` instead of each duplicating its own literal, so they track any theme's contour brightness automatically going forward.

  Fixes #49, #50, #51, #52, #53, #54, #55, #56, #57, #58, #59, #60, #61, #62, #63, #64.

## 5.18.0

### Minor Changes

- 41bb4b7: **Input** — new `[name]` and `[autocomplete]` inputs, forwarded to the native `<input>`. Without them, `<kp-input type="password">` (and email/username fields) had no way to signal to the browser what they are, so autofill and "save password" prompts didn't trigger on login/register/reset-password forms. Both are optional and additive — existing usages are unaffected. The Login example now sets `autocomplete="username"` / `autocomplete="current-password"` to demonstrate it.

## 5.17.0

### Minor Changes

- Structural + product additions — all additive, no component API changed, visually neutral except where a new feature is opted into.
  - **Density seam.** `provideKansoDensity()` + `KP_DENSITY` from `@kanso-protocol/ui/density`: one app-level preference (`compact`/`comfortable`/`spacious`) sets the _default_ size for size-aware components; an explicit `[size]` always wins. Table honors it today; others adopt the same 3-line pattern as needed.
  - **N-theme build + high-contrast theme.** The token build generalized from hard-coded light/dark to a `THEMES` list (`dark.css` is byte-identical); adding a theme is dropping `tokens/themes/<name>.json` + a list entry. A `[data-theme="high-contrast"]` theme ships as the first extra theme (all 82 curated contrast pairs pass AA, pillars at AAA). `generate-brand-theme` gained `--neutral` / `--status` ramp overrides with per-hue WCAG enforcement.
  - **New: `@kanso-protocol/ui/variable-virtual-list`** — variable-height window virtualization via a cumulative-offset prefix sum + binary search; a uniform `[itemHeight]` reduces byte-for-byte to the fixed-height `virtual-list` fast path.
  - **New: `@kanso-protocol/ui/charts`** — a dependency-free token bridge (`kansoEChartsTheme` / `kansoChartColors`) that styles your own chart library (ECharts / Chart.js) with Kanso tokens. No charts component shipped.
  - **Rich `<kp-select>` options** — optional `icon` + `description` on `KpSelectOption`; the selected option's icon mirrors into the single-select trigger. Plain label-only options render exactly as before.
  - **Notification Center incremental pagination** — `[pageSize]` window + a "Show N more" control + `(loadMore)` emitting `{ visible, total }`; the window resets when the `notifications` list is replaced.
  - **Anchor-aware Popover** — the `[kpPopover]` directive tracks its trigger on scroll/resize and auto-closes when the anchor scrolls out of view (IntersectionObserver), fixing the scroll-detach bug. New `kpPopoverCloseOnAnchorHidden` input (default `true`) opts out.
  - **Derived action matrix.** The 216-combo action-role state matrix is now machine-derived from two rule templates (saturated for `primary`/`danger`, neutral for `neutral`); `check:matrix` fails CI if any committed cell diverges from the spec — extending `validate:tokens` (completeness + solid-default ramp) to every variant/state.
  - **Fixes.** `accordion` chevron transition now collapses under `prefers-reduced-motion` (was escaping its reduced-motion block; caught by the reduced-motion CI spec); Notification Center's "Show more" control moved out of the `role="list"` container to satisfy `aria-required-children`.

## 5.16.0

### Minor Changes

- Design-system integrity pass — make the architecture enforce what it declares.
  - **Enforcement gates (CI + husky).** `validate:tokens` (state-matrix completeness, the rest→hover→active ramp-step invariant, dark-override existence); `check:contrast` (WCAG AA on curated foreground/background token pairs in both themes — caught and fixed `icon-warning`, which was 2.15:1); machine-readable stability (`docs/stability.json` + a README/stability drift guard); and the `raw-motion-duration` / `raw-shadow` lint rules promoted from warn to error.
  - **Accessibility.** Tokenized focus ring (`--kp-focus-ring-width` / `-offset`); `prefers-reduced-motion` honored across all 43 animated components; `@media (forced-colors: active)` support for 29 interactive components (Windows High Contrast).
  - **MCP.** New `check_composition` tool (12 total) flags mixed sizes in a row and beta-tier usage; the manifest is deduped (one primary record per component + `subSelectors`), carries a `stability` tier, includes the previously-missing `table-virtual`, is deterministic, and is guarded by a CI freshness gate; Figma-node lookups degrade gracefully instead of serving a wrong node.
  - **Elements DX.** Ships `custom-elements.json` (Custom Elements Manifest) and generated `JSX.IntrinsicElements` types so `<kp-*>` type-checks in React/TSX; the elements bundle is now under the bundle-size budget; client-only SSR behavior is documented.
  - **Brand tool.** `generate-brand-theme` now measures WCAG contrast per hue (with `--enforce-aa`) instead of asserting the false "preserved by construction" guarantee.

  No breaking changes — every addition is additive and visually neutral (media-gated or value-identical).

## 5.15.0

### Minor Changes

- **New: `<kp-table-virtual>`** — a windowed table for large datasets (>500 rows), bundling `<kp-table>` + `<kp-virtual-list>` so consumers don't wire virtualization by hand. A sticky header sits over a virtualized body; header and rows share one CSS grid template (give columns a `width` or they share `1fr`); fixed `[rowHeight]` keeps scrolling cheap. Reuses Table's `KpTableColumn` model with `accessor` text cells + `kpVirtualTableCell` templates for rich cells, and emits `(rowClick)`. Semantics are a labelled list (mirroring `<kp-virtual-list>`), not a `role="grid"`. New secondary entry point `@kanso-protocol/ui/table-virtual` (and a `kp-table-virtual` custom element). This closes the last roadmap "Later" item — the catalog is feature-complete and fully `stable`.

## 5.14.0

### Minor Changes

- 19093b6: **Header** — responsive `[mobileBreakpoint]`. Below the given viewport width the inline nav collapses to a hamburger button that emits `(menuClick)` (wire it to open your Drawer / Sidebar). Null (default) keeps the nav inline at all widths — no behavior change for existing headers. SSR-safe. Resolves the header open question → promoted `beta → stable` (patterns now 19 stable · 1 beta). Also drops an unused `NgTemplateOutlet` import (clears an NG8113 build warning).

## 5.13.0

### Minor Changes

- 3fdbcbf: **Combobox** — async search API. `(queryChange)` is the fetch trigger (debounce it via `[filterDebounce]`, ms); `[serverFilter]` turns off the built-in client-side filtering so the consumer supplies already-filtered `options`; `[loading]` shows a loading row and suppresses the empty message while fetching. All existing client-side behavior is unchanged by default. Resolves the combobox open question → promoted `beta → stable`. **All 41 components are now `stable`.**

## 5.12.0

### Minor Changes

- 6124a08: **Toast** — per-corner routing. `show({ position })` (and the convenience methods) target a specific corner; each `<kp-toast-host>` now renders only the toasts matching its own `[position]` (unset routes to `top-right`, the default), showing the most recent `[max]`. Previously every host rendered every toast. Backward compatible — a single default host keeps showing all toasts. Resolves the toast open question → promoted `beta → stable`. **All 40 components are now `stable`.**

## 5.11.0

### Minor Changes

- a90cf99: **Tree** — lazy-load contract for expandable nodes. Expanding an `expandable` node that has no loaded `children` emits `(nodeExpand)`; set the node's `loading` flag while fetching and the tree shows a loading row until `children` is populated. Resolves the tree open question → promoted `beta → stable` (now 38 stable · 2 beta components).

## 5.10.0

### Minor Changes

- c2d327f: **PageHeader** — new `[collapsed]` compact mode that hides the breadcrumbs and description rows (keeping the title, actions, and tabs). Pair it with your own scroll listener for a shrink-on-scroll header, or toggle it explicitly. Resolves the page-header open question → promoted `beta → stable` (patterns now 17 stable · 3 beta).

## 5.9.0

### Minor Changes

- f4d12e7: **NotificationCenter** — long-list pagination. Set `[pageSize]` to show the first N items with a "Show more" button that reveals the next page client-side; `(loadMore)` emits the new visible count so server-driven lists can append. Null `pageSize` shows everything, as before. Resolves the notification-center open question → promoted `beta → stable` (patterns now 16 stable · 4 beta).

## 5.8.0

### Minor Changes

- 707a87a: **UserMenu** — new `[presence]` input drives the avatar's presence dot (`online` / `away` / `busy` / `offline`, or `null` to hide it). Previously the dot was hard-coded to `online`. Resolves the user-menu open question → promoted `beta → stable` (patterns now 15 stable · 5 beta).

## 5.7.0

### Minor Changes

- 89b2799: **Sidebar** — optional collapse persistence. Set `[persistKey]="'…'"` and the expanded/collapsed choice is saved to `localStorage` under that key and restored on init (SSR-safe — no-op on the server / when storage is unavailable). Without a key, collapse stays session-scoped (in-memory), as before. Resolves the sidebar open question → promoted `beta → stable` (patterns now 14 stable · 6 beta).

## 5.6.0

### Minor Changes

- e59dc03: **StatCard** — new built-in data-driven sparkline. Pass `[sparklineData]="[…]"` (a numeric series, ≥2 points) to draw an inline trend line, colored by the card's trend tone (success / danger / accent). The `[kpStatCardSparkline]` projection slot still takes precedence for a custom chart, and `[showSparkline]` without data falls back to the placeholder. Resolves the stat-card open question → promoted `beta → stable` (patterns now 13 stable · 7 beta).

## 5.5.0

### Minor Changes

- 17957d7: **MarkdownViewer** — the default parser now lazy-loads `marked` via dynamic `import()` instead of a static top-level import, so consumers who don't render markdown eagerly can code-split it out of their initial bundle. `[parser]` now accepts a **synchronous or async** function (`(md) => string | Promise<string>`); rendering resolves on a microtask and triggers change detection. This resolves the markdown-viewer open question → promoted `beta → stable` (now 34 stable · 6 beta · 1 experimental).

## 5.4.1

### Patch Changes

- 97d999c: **Menu** — `<kp-dropdown-menu>` gains proper WAI-ARIA roving keyboard navigation. `Arrow Down` / `Arrow Up` move focus across enabled items (wrapping), `Home` / `End` jump to first / last, and section labels, dividers, and disabled items are skipped. `Tab` still works as before. This resolves the menu's last open API question, promoting it `beta → stable` (now 30 stable · 10 beta · 1 experimental).

## 5.4.0

### Minor Changes

- 39f0fff: i18n polish — unify validation messages under `KP_STRINGS` and auto-detect the timepicker clock format.
  - **Validation messages folded into `KP_STRINGS`.** Form-field validation copy now lives under `KP_STRINGS.validation` (one token for all localizable strings) — `{ provide: KP_STRINGS, useValue: { validation: { required: '…' } } }`. The standalone `KP_VALIDATION_MESSAGES` token is **deprecated but still honored** (merged on top), so existing apps keep working. Overrides may be partial; per-field `[errors]` still wins. Types + defaults (`KpValidationMessages`, `KP_DEFAULT_VALIDATION_MESSAGES`) now live in the `i18n` entry point and are re-exported from `form-field` for back-compat.
  - **`<kp-time-picker>` defaults to `format="auto"`**, deriving 12h/24h from `KP_LOCALE` (e.g. `en-US` → 12h, `de-DE` → 24h) via `Intl`. Pass `format="12h"` / `"24h"` to force a convention. Behavior change: under the default, a 12h locale now renders a 12h picker instead of the previous fixed 24h.

## 5.3.1

### Patch Changes

- 203ebf9: Dark theme token consistency — the dark theme's primary/accent semantic tokens now reference the accent ramp (`var(--kp-color-blue-*)`) instead of hardcoded literals, so a runtime brand recolor cascades through the dark theme exactly like it already did in light. 216 semantic overrides in `tokens/themes/dark.json` were converted from literals to references (173 were exact duplicates of a ramp stop — zero visual change; 43 primary/accent off-ramp tints were snapped to the lightness-nearest accent stop — a small refinement of the dark primary foreground/border shades). Status, neutral, and surface tokens stay fixed by design (a danger badge is red regardless of brand). The dark CSS format now honors `outputReferences` so these var() chains are preserved.

  Also adds a **Theme Editor** Storybook page (Foundations) for generating a custom theme: pick a brand color to recolor the whole accent ramp, or hand-tune any stop of any ramp in light/dark, with a live preview and CSS / DTCG-JSON export. (Storybook-only; not shipped in the package.)

## 5.3.0

### Minor Changes

- da21948: Storybook review batch — Badge gains an additive numeric counter plus several component fixes.
  - **Badge**: new `counter` input — a small rounded count chip rendered after the label (same idea as the Tabs count), fully additive (never changes the label/icon/dot/shape). Its background is a translucent tint of the current text color, so it adapts to any badge color. When a counter is present the badge's trailing padding tightens to match the chip's top/bottom inset. `count` shape padding is now per-size instead of a flat 2px so multi-digit counts (`12`, `99+`) no longer crowd the edges.
  - **Textarea**: `resize="both"` now resizes on both axes — resize moved from the inner field to the host so the bordered box grows/shrinks together.
  - **Button**: `iconOnly` / `disabled` / `loading` use `booleanAttribute`, so the bare `iconOnly` attribute correctly makes the button square.
  - **FilterBar**: filter chips now match the `sm` control height (28px) so they line up with the “Add filter” / “Clear all” buttons.
  - **Header**: the user button follows button-grammar padding and aligns to the 36px icon-button height.

## 5.2.0

### Minor Changes

- Component improvements from a Storybook review pass:
  - **accordion** — content panel now animates open/close smoothly (CSS `grid-template-rows` 0fr→1fr over `--kp-motion-duration-normal`, content kept in the DOM + `inert`/`aria-hidden` when collapsed; respects `prefers-reduced-motion`).
  - **combobox** — the dropdown panel + options now match the component `size` (the portaled panel previously lost the host size context and always rendered small).
  - **dialog** — new `footerLayout="start"` (actions packed left); mark a footer item `[kpDialogFooterEnd]` to push it (e.g. Cancel) to the right.
  - **drawer** — `[modal]` (set `false` for a non-modal drawer: no backdrop, no scroll-lock, page stays interactive); `[variant]="floating"` (inset from the edges, rounded all corners, works from any side); always-on subtle border; `[elevated]` for an optional shadow (light-theme friendly).
  - **popover** — positioning is now fully viewport-aware via the shared `computeOverlayPosition` (applies the flipped side + arrow offset so the arrow tracks the trigger), repositions on scroll/resize, keeps a gap so it no longer overlaps the trigger, and the inner buttons no longer flash a dark border on open.

  Also: revived the `kanso-lint-tokens` architecture gate (it scanned the pre-v5 `packages/{components,patterns}` paths and silently linted zero files since the single-package migration; now scans `packages/ui/*`), and tokenized one stray raw duration in `theme-toggle`.

## 5.1.2

### Patch Changes

- 7402928: Fix tooltip positioning near a viewport edge. Two gaps remained after the earlier flip/clamp work:
  - **Arrow drifted off the trigger when the body was edge-clamped.** When a trigger sits near a screen edge, the tooltip body is clamped inward, but the arrow stayed centred on the body — so it pointed away from the trigger. `computeOverlayPosition` now returns an `arrowOffset` that re-points the arrow at the trigger centre (clamped into the rounded-corner zone), and the tooltip applies it.
  - **Tooltip didn't follow its trigger on scroll/resize.** The fixed-positioned tooltip is now repositioned (rAF-throttled, capture-phase so scrollable ancestors count) while open, so it no longer drifts toward a screen edge when the page scrolls.

  `KpTooltipDirective` now uses the shared `computeOverlayPosition` util (removing a duplicated copy that could drift from it).

## 5.1.1

### Patch Changes

- SSR hardening. `theme-toggle` no longer throws during server-side teardown (its menu cleanup touched `window` unguarded), and `rich-text-editor` only instantiates its TipTap editor in the browser (`isPlatformBrowser`) — on the server it renders an empty host and boots on hydration. The other overlay/drag components were already guarded. See `docs/ssr.md` for the full SSR contract.

## 5.1.0

### Minor Changes

- `notification-item` rows are now interactive: the previously-declared `click$` output is wired to a real click, and the row is keyboard-operable (focusable, `Enter` / `Space` activate) — matching its `cursor: pointer` affordance. Before, `click$` never fired, so `notification-center`'s `(itemClick)` could not be triggered by a user. No template or input API changed; existing consumers that already subscribe to `itemClick` / `click$` start receiving events. Note rows now join the tab order.

## 5.0.0

### Major Changes

- Consolidate the former 64 per-component npm packages into a single `@kanso-protocol/ui` package with one secondary entry point per component and pattern (ADR 0002).

  **Breaking — packaging only.** No component selector, input, output, or template internal changed. This is a pure import-path migration:
  - Install once: `npm i @kanso-protocol/ui` (replaces all `@kanso-protocol/<name>` dependencies).
  - Import per-subpath: `@kanso-protocol/<name>` → `@kanso-protocol/ui/<name>` (components and patterns share one flat namespace).
  - `@kanso-protocol/core` (tokens / types / utils) folded into the package root: `@kanso-protocol/core` → `@kanso-protocol/ui`.
  - Styles: `@kanso-protocol/core/styles/*` → `@kanso-protocol/ui/styles/*`.
  - i18n: `@kanso-protocol/i18n` → `@kanso-protocol/ui/i18n`.

  Tree-shaking is preserved — each entry point is an independent ESM module. See [`docs/MIGRATION-v5.md`](https://github.com/GregNBlack/kanso-protocol/blob/main/docs/MIGRATION-v5.md) for the upgrade guide and codemod. The legacy 64 packages remain published at their final 4.x with a deprecation notice.
