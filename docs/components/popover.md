# Popover

> Floating panel with optional header, body, footer, and a directional arrow. Use `KpPopoverDirective` to attach it or a dropdown menu to a trigger.

## Contract

Import `KpPopoverDirective` from `@kanso-protocol/ui/popover`. The directive owns opening, closing, viewport positioning, and portaling to `document.body` or the nearest open dialog. It accepts a template containing a menu, a form, or `kp-popover` content.

```html
<button kpButton [kpPopover]="actions" #menu="kpPopover" aria-haspopup="menu">Actions</button>
<ng-template #actions>
  <kp-dropdown-menu>
    <kp-menu-item label="Edit" (click)="edit(); menu.close()" />
  </kp-dropdown-menu>
</ng-template>
```

The default trigger is click. Set `kpPopoverTrigger="hover"` for pointer and focus interaction. A hover panel remains open while the pointer crosses the transparent trigger/panel gap or stays in the panel. Keyboard-visible focus also keeps it open; focus left behind by a mouse click does not pin it open after pointer leave. Escape closes the panel. Outside pointer presses close it, and scrolling or resizing repositions it. For manual control, set `kpPopoverTrigger="manual"` and call `open()`, `close()`, or `toggle()` on the directive.

The `kp-popover` component supplies the panel appearance. Existing overlay integrations can render this component inside their own overlay container.

### Anatomy

```
Host (inline-block, filter: drop-shadow)
├─ Body
│   ├─ Header         (optional — Title + Description + Close)
│   │   ├─ Text
│   │   │   ├─ Title
│   │   │   └─ Description   (optional)
│   │   └─ Close             (optional)
│   ├─ Header Divider (optional)
│   ├─ Content slot   (default <ng-content>)
│   ├─ Footer Divider (optional — only when Footer is on)
│   └─ Footer         (optional — projected via [kpPopoverFooter])
└─ Arrow              (optional — 12 positions: 4 sides × 3 anchors)
```

The host uses `filter: drop-shadow()` (not a `box-shadow` on the body). `drop-shadow` follows the **combined silhouette** of the body rectangle and the triangular arrow, so the shadow wraps around the arrow naturally and grows with content. This is what you get in the Figma source with a Group-as-container; the CSS mirrors it one-for-one.

### Sizes

| Size | Width | Padding | Gap (sections) | Gap (title↔desc) | Radius | Close | Arrow (b × h) |
|------|-------|---------|----------------|------------------|--------|-------|---------------|
| sm   | 280   | 12      | 8              | 2                | 10     | 20    | 10 × 7        |
| md   | 360   | 16      | 12             | 4                | 12     | 24    | 12 × 8        |
| lg   | 480   | 20      | 16             | 4                | 14     | 24    | 12 × 8        |

Text styles:
- **sm**: Title = `text/sm` medium, Description = `text/xs`, Body = `text/sm`
- **md**: Title = `text/md` medium, Description = `text/sm`, Body = `text/sm`
- **lg**: Title = `text/lg` medium, Description = `text/md`, Body = `text/md`

### Arrow positions

12 positions total: **top / right / bottom / left** sides × **start / center / end** anchors. Pick by where the trigger sits relative to the popover:

- **top-start / top-center / top-end** — popover sits *below* a trigger; arrow points up at the trigger.
- **bottom-\*** — popover sits *above* a trigger.
- **left-\*** — popover sits to the *right* of a trigger.
- **right-\*** — popover sits to the *left* of a trigger.

The "start / center / end" anchor shifts the arrow along that edge (16 px from the corner, center, or 16 px from the other corner). Use `'none'` when you don't want the arrow at all.

## API

### Inputs

| Name | Type | Default | Description |
|------|------|---------|-------------|
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Component size |
| `arrowPosition` | `KpPopoverArrowPosition` | `'none'` | One of 13 values (none + 12 side/anchor combos) |
| `title` | `string` | `''` | The header title text |
| `description` | `string` | `''` | Supporting description under the title. Hidden when empty |
| `showHeader` | `boolean` | `true` | Render the entire header (title + close) |
| `showHeaderDivider` | `boolean` | `false` | Thin divider between header and body |
| `showFooter` | `boolean` | `false` | Render the footer slot |
| `showFooterDivider` | `boolean` | `true` | Divider between body and footer; ignored when `showFooter` is false |
| `closable` | `boolean` | `true` | Render the ✕ close button in the header |

### Outputs

| Name | Type | Description |
|------|------|-------------|
| `close` | `EventEmitter<MouseEvent>` | Fires when the close button is clicked |

### Content projection

- **Default slot** — body content. Strings, inline layouts, nested components all work.
- **`[kpPopoverFooter]` slot** — any number of footer controls (typically two buttons: Cancel + Confirm). Stacked horizontally, justified to the right, 8 px gap.

```html
<kp-popover size="sm" arrowPosition="top-center"
            title="Delete this item?" description="This action cannot be undone."
            [closable]="false" [showFooter]="true"
            (close)="cancel()">
  Body content goes here.

  <button kpButton kpPopoverFooter size="sm" variant="ghost" color="neutral">Cancel</button>
  <button kpButton kpPopoverFooter size="sm" color="danger">Delete</button>
</kp-popover>
```

## Variants

| Dimension | Values |
|-----------|--------|
| Size | sm, md, lg |
| Arrow position | none, top-start, top-center, top-end, right-start, right-center, right-end, bottom-start, bottom-center, bottom-end, left-start, left-center, left-end |

## States

Popover is **non-interactive by default** — the body is a static panel. The only interactive affordances are whatever you project inside (buttons in footer, form controls in body) plus the optional close button, which owns its own hover / focus styles.

When you wire the popover up to a trigger, the usual UX is:

- Open on click (not hover) — popovers are longer-lived than tooltips
- Dismiss on outside click, `Escape`, or the built-in close button
- When the popover contains interactive content, focus moves into the popover on open and returns to the trigger on close (focus-trap behavior is the overlay layer's job, not this component's)

### `[kpPopover]` directive positioning

The shipped `[kpPopover]` directive owns positioning and lifecycle so you don't have to bring your own overlay layer. While a panel is open it is **anchor-aware**:

- **Tracks the trigger** on scroll and resize. A capture-phase `scroll` listener catches nested scroll containers (not just the window) and reruns the shared viewport-flip/clamp math, so the panel stays pinned to its trigger instead of drifting toward a screen edge.
- **Auto-closes when the anchor leaves the viewport.** An `IntersectionObserver` on the trigger closes the panel once the trigger has scrolled entirely out of view — a stale panel clamped to a screen edge with no visible anchor is worse than a graceful close. Feature-detected (no-op under SSR / engines without `IntersectionObserver`). Opt out with `[kpPopoverCloseOnAnchorHidden]="false"` to keep the panel open while the anchor is off-screen (it still tracks the trigger on scroll/resize).

| Directive input | Type | Default | Description |
|-----------------|------|---------|-------------|
| `kpPopoverCloseOnAnchorHidden` | `boolean` | `true` | Auto-close the panel when the trigger scrolls entirely out of the viewport. Set `false` to keep it open while the anchor is off-screen. |

## Accessibility

- Host has `role="dialog"` — screen readers announce the content as a dialog.
- Pair the trigger with `aria-haspopup="dialog"` and `aria-expanded` while open. Point `aria-controls` at the popover's `id`.
- Provide an accessible name via the header title, or set `aria-label` on the popover explicitly if no header is present.
- The close button is a real `<button>` with `aria-label="Close"`.
- Do not rely on the arrow for meaning — it's decorative; the popover content must stand on its own.

## Do / Don't

### Do
- Use for contextual, click-triggered panels: confirmation prompts, share menus, secondary options, quick forms.
- Keep content focused — one decision, one form, one menu. If it grows past ~ three actions, consider a Dialog/Modal.
- Pair `danger` styling in the footer with a neutral "Cancel" so the destructive action has a counterpart.
- Use an arrow whenever the popover's relationship to a trigger isn't obvious.

### Don't
- Don't nest Popover inside Popover — flatten the flow into a single panel.
- Don't replace a Modal with a Popover for blocking confirmations (unsaved work, destructive actions that need full attention).
- Don't use a Popover for a fleeting hint — that's Tooltip.
- Don't rely on the default `showFooterDivider` when `showFooter` is off; the component hides the whole footer group (divider + footer) together, but it's cleaner to set `showFooter` explicitly.

## References

- **Figma component**: [`Popover` Component Set](https://www.figma.com/design/lhWTPOMJMCNhnwM9nNMCuH/Kanso-Protocol-Design-System?node-id=3271-8580)
- **Storybook**: https://gregnblack.github.io/kanso-protocol/?path=/docs/components-popover
- **Source**: `packages/ui/popover/src/popover.component.ts`
- **Tokens used**:
  - Background: `popover/bg`
  - Border / divider: `popover/divider` (1px lines inside)
  - Title: `popover/fg-title`
  - Description: `popover/fg-desc`
  - Body: `popover/fg-body`
  - Focus ring (close): `color/focus/ring`
  - Typography: palette Text Styles (`text/xs` through `text/lg`) mapped by size
  - Shadow: layered `filter: drop-shadow()` stack applied to the host

## Changelog

- `0.1.0` — Initial component. 3 sizes × 13 arrow positions, optional header / footer / dividers, projected body and `[kpPopoverFooter]` slots, close affordance with `close` event. Layered `filter: drop-shadow()` on the host so the shadow follows the combined body+arrow silhouette and resizes automatically with content. Positioning is intentionally left to the caller.
- _Unreleased_ — `[kpPopover]` directive is now anchor-aware: tracks the trigger on scroll/resize and auto-closes when the anchor scrolls out of view (`IntersectionObserver`), fixing the scroll-detach bug. New `kpPopoverCloseOnAnchorHidden` input (default `true`) opts out of the auto-close.
