# Shadcn styling baseline

These components use the official **New York / Tailwind 4 / Radix** styles and the **Neutral** theme from shadcn/ui revision [`c666d3cf934de461faf5ebfb24717cf06ab3bbd5`](https://github.com/shadcn-ui/ui/tree/c666d3cf934de461faf5ebfb24717cf06ab3bbd5/apps/v4/registry/new-york-v4/ui). Theme values come from the [matching Neutral theme definition](https://github.com/shadcn-ui/ui/blob/c666d3cf934de461faf5ebfb24717cf06ab3bbd5/apps/v4/registry/themes.ts).

All 27 component files were reviewed. Existing individual Radix package imports, public exports, and application behaviors are retained. Equivalent Tailwind utilities may use the canonical spelling required by this repository's linter.

## Retained extensions

| Component                     | Extension                                                                                                                                                                                                                                                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Button / RippleButton         | `Button` remains the ripple-enabled export; `SimpleButton` omits the ripple. Loading indicators, animation options, custom ripple classes, refs, and `asChild` remain supported. Child and parent click handlers both run.                                                                                    |
| Button variants               | `primary` aliases the official `default` appearance. `base` and `input` share the original shadcn `outline` appearance. Success, warning, and destructive intents remain available across variants. Success and warning use paired foreground tokens and solid dark-mode fills to preserve text contrast.     |
| Textarea / InputGroupTextarea | JavaScript autosizing, row limits, and height callbacks remain supported. The upstream `field-sizing-content` utility is omitted so it does not compete with JavaScript sizing.                                                                                                                               |
| Input / Textarea              | Existing handling of `readOnly` and `disabled` is retained. The generic Input's checkbox size specialization is retained.                                                                                                                                                                                     |
| Dropdown menu                 | Optional tooltips on items and submenu triggers remain supported. Disabled regular items still receive pointer hover for explanatory tooltips while their click handlers and nested links are disabled. The optional `ghost` content variant retains a borderless surface using the standard popover palette. |
| Table                         | `tableContainerRef` remains supported.                                                                                                                                                                                                                                                                        |
| Progress                      | `indicatorClasses` remains supported.                                                                                                                                                                                                                                                                         |
| Alert dialog                  | `onInteractionOutside` remains supported. Size attributes support the upstream dialog styles.                                                                                                                                                                                                                 |
| Form                          | Existing field-ID fallback and error metadata are retained.                                                                                                                                                                                                                                                   |
| Toggle                        | The additional `xs` size remains available.                                                                                                                                                                                                                                                                   |
| Chart                         | Per-series colors and light/dark configuration remain supported. Theme-specific series colors use `light-dark()` and inherit the root color scheme, including system preference before an explicit theme is set. Dashed indicators use their series border color.                                             |

Form, label, progress, and toggle-group already had matching standard visual styles and did not need changes. Skeleton keeps its original structure and animation with the dedicated theme color described below. The shared Dialog used by CommandDialog was also aligned with the upstream dialog styles while retaining its `onClose` callback.

## Badge variants and tones

The existing `default`, `secondary`, `destructive`, `outline`, `ghost`, and `link` variants keep their original appearance. Colored badges use two additional appearances:

```tsx
<Badge variant='soft' tone='blue'>Blue</Badge>
<Badge variant='soft-outline' tone='green'>Paid</Badge>
```

`soft` follows the shadcn custom-color example: a pale tint with darker text in light mode, and a deep tint with lighter text in dark mode. `soft-outline` adds the subtle colored border used by application status badges. Both use the same palette. The typed `tone` prop supports `neutral`, `blue`, `green`, `sky`, `purple`, `red` and `amber`, with `neutral` as the default. Tone affects only the two soft appearances; existing variants continue to use their existing tokens.

Each palette is defined once in `src/app/globals.css` with paired `light-dark()` background, foreground, border, and link-hover values. Colors from the documentation use their 50/700 light-mode and 950/300 dark-mode pairs. Neutral uses 100/700 and 800/300. Hover fills apply to linked badges, preserving the existing `asChild` behavior; static status labels do not gain a button-like hover treatment.

Order, customer-registration, invoice-status, and invoice-mapping badges now consume the shared `soft-outline` variants instead of repeating color classes. Existing status labels, color families, icons, dots, tooltip descriptions, keyboard focus, and mapping logic are retained. The status mapping remains in the domain components; the base Badge knows only appearances and color tones. `BadgeProps`, `BadgeTone`, and the conflict-resolved `badgeVariants` helper are exported for typed reuse. Explicit class overrides remain supported.

## Theme and future changes

Core tokens in `src/app/globals.css` start from the official Neutral theme, including its monochrome chart palette. The application uses a soft gray light-mode canvas (`--background: oklch(0.97 0 0)`) with white cards, the previous charcoal dark-mode canvas (`--background: #1d1d1d`) with lighter cards (`--card: oklch(0.29 0 0)`), stronger section borders in both modes, and darker light-mode secondary text (`--muted-foreground: oklch(0.52 0 0)`). These theme adjustments improve surface separation while preserving the standard component structure. The main content panel uses `bg-background`, and order-detail cards use their default opaque `bg-card` surface and shadow rather than a translucent background override.

The light-mode sidebar uses a white navigation surface and a stronger divider against the soft gray main canvas. The desktop and mobile menubars use a separate `--menubar` surface: soft gray in light mode (`oklch(0.94 0 0)`) with a bottom border, and the previous neutral-900 color in dark mode. Desktop and mobile navigation consume the sidebar tokens; the dark sidebar keeps its previous neutral-800 appearance.

Application-specific tokens remain available. Each theme color is declared once in `:root`, with its light and dark values adjacent in `light-dark(light, dark)`. Values shared by both themes remain ordinary declarations. The root `color-scheme: light dark` follows the system preference; explicit `data-theme="light"` or `data-theme="dark"` selects one scheme. The body inherits that scheme, including native form controls and scrollbars. There is no duplicated dark palette or palette media-query fallback.

Secondary buttons use the dedicated `--button-secondary`, `--button-secondary-border`, and `--button-secondary-hover` tokens. These retain the previously approved white light-mode surface, stronger neutral border, and gray hover fill. Dark mode retains the input border and translucent input fills (30% normally, 50% on hover). Foreground text is explicit so it does not inherit an unrelated parent text color. Both `Button` and `SimpleButton` share this definition, including direct `buttonVariants` consumers. Custom intents and theme-specific overrides remain supported; colored secondary intents also tint their borders. Explicit dark utility selectors retain the existing precedence for consumers with light-only overrides. All colors remain declared once in the theme tokens.

The `outline` variant and its `base`/`input` compatibility aliases use the original shadcn style again: a background-colored surface, standard border, and accent hover treatment, including the original dark input treatment. Outline does not necessarily mean transparent; shadcn uses an explicit background. `OrderActionsMenu` and the buttons opening the create-customer and park-invoice workflows use `secondary`. The `primary` override and explicit variant selection on `OrderActionButton` remain available, and final confirmation buttons keep their existing variants.

Form controls use `--field`, `--field-border`, and `--field-hover` tokens. Inputs, autosizing textareas, select triggers, and input-group containers share a white light-mode surface and clearer border, while dark-mode fills and borders retain their original values. Grouped inner controls remain transparent and borderless so the outer group owns the surface, border, focus, and invalid state. Placeholder and disabled styling are preserved.

Selected default tabs use `--tabs-active` and `--tabs-active-border`, giving them a white surface and visible border in light mode. Dark-mode selected styling is retained. Line tabs keep their transparent surface, transparent border, and underline indicator. The orders toolbar retains its existing transparent tab-list layout and pill-shaped filters; its filter triggers inherit the field surface rather than overriding it with transparency. The existing column-menu secondary-button choice is preserved.

Skeletons use their own `--skeleton` token, paired with `light-dark(var(--color-neutral-300), var(--color-neutral-600))`. These are the exact accent tones used before the redesign, restored specifically for loading placeholders without changing the interaction accent palette. The shared Skeleton keeps its pulse animation, dimensions, props, and class overrides. Loading pages inherit the change automatically.

The extended Tailwind `dark` variant is still required for `dark:` utilities. It activates for an explicit dark theme or for a dark system preference when no theme attribute is present. Required-field marker colors and chart series colors also use `light-dark()`.

Use semantic surface/foreground pairs such as `bg-primary text-primary-foreground`. Keep additional behavior separate from the baseline style definitions where possible, and compare upstream changes before overwriting local files.

Page-level `className` overrides and custom components outside this directory can still change the final appearance. In particular, the custom shared form Select and OrdersTable header still define their own visual overrides.

## Validation

The shared button treatment is validated across page, card, popover, and sidebar surfaces, normal/hover/focus states, explicit and system themes, disabled/loading/asChild behavior, and ripple cleanup. The secondary transfer also checks that the new secondary appearance matches the previously approved outline treatment and that outline and its aliases match the original shadcn appearance.

The `light-dark()` migration was checked in a browser against the previous stylesheet: all 70 color tokens rendered identically across six combinations of explicit light/dark/no preference and system light/dark. Native system colors, root/body/input color-scheme inheritance, `dark:` utility activation, and themed, constant, and token-based chart colors were also verified.

A temporary browser gallery verified explicit light/dark themes, system dark mode, explicit light mode on a dark system, and chart theme selection. Primary, secondary, success, and warning button text pairs exceeded 4.5:1 contrast in those checks. This is a targeted check, not an accessibility audit of all components and states.

Browser interaction checks covered ripple creation and cleanup, loading indicators, disabled controls, slotted click handlers, button/table refs, tabs, checkboxes, toggles, textarea autosizing, custom progress indicators, menu opening and disabled-item hover, and the alert-dialog outside-click callback. Tailwind CSS compilation and formatting checks were also run.

The full TypeScript check has a pre-existing missing `@typescript-eslint/parser` dependency in `config/eslint_rules/color-mode-styles/tests/color-mode-tests.test.ts`. Component linting reports warnings from the existing rule that requires explicit light/dark classes, even when semantic tokens already supply both theme values.
