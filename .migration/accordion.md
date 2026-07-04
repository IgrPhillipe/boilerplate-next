# accordion

2026-07-04, transformation engine (new-york style — no base-new-york counterpart), migrated clean.

## Changed

**src/components/ui/accordion.tsx**

- Import changed from `{ Accordion as AccordionPrimitive } from "radix-ui"` → `{ Accordion as AccordionPrimitive } from "@base-ui/react/accordion"`. Same namespace pattern; Root/Item/Header/Trigger map 1:1.
- `AccordionPrimitive.Content` → `AccordionPrimitive.Panel` (Base UI part rename).
- Trigger chevron class `[&[data-state=open]>svg]:rotate-180` → `[&[data-panel-open]>svg]:rotate-180`. Base UI Trigger sets `data-panel-open` (not `data-state`).
- Panel class `data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down` → `data-[closed]:animate-accordion-up data-[open]:animate-accordion-down`. Base UI Panel sets `data-open` / `data-closed`.

Leftover sweep clean:
```
grep -n "radix-ui\|@radix-ui" src/components/ui/accordion.tsx
# → zero hits
```

## Left alone

- `radix-ui` umbrella package remains in `package.json` — other components (button) may depend on it; not removed.
- `components.json` style stays `new-york` — no `base-new-york` counterpart exists; future `shadcn add` will deliver radix variants. Migrate manually or wait for shadcn to ship a base-new-york style.

## Behavior changes

- **`collapsible` prop removed.** Base UI Accordion.Root is always collapsible; the Radix `collapsible={false}` behavior (prevent closing the last open item in single mode) has no equivalent. Flag if consumers relied on non-collapsible single-mode.
- **`type` prop removed.** Use `multiple` boolean instead (`multiple={false}` default = single, `multiple={true}` = multiple). Any consumer passing `type="single"` or `type="multiple"` will get a TypeScript error.
- **`data-state` gone.** External CSS targeting `[data-state="open"]` or `[data-state="closed"]` on accordion elements will silently stop working. Use `[data-open]` / `[data-closed]` instead.

## Verify by hand

1. Render `<Accordion>` with 3 items, default `multiple={false}`.
2. Click trigger → panel opens; click again → closes.
3. Open item A, then click item B → A closes, B opens (single mode).
4. Switch to `multiple={true}` → both A and B can be open simultaneously.
5. Tab to trigger, press Enter/Space → toggles.
6. Confirm chevron rotates 180° when panel is open.
7. Confirm open/close animation runs (height transition via `animate-accordion-up/down`).
