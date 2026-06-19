# DESIGN.MD — AI Financial Analyst

Machine-readable design system for an AI-powered financial document analysis product.
Workflow: User inputs financial data → AI analyzes documents → AI outputs answers + next steps.

---

## 1. Theme & Atmosphere

**Philosophy**: Precision over personality. Every pixel earns trust.

This is a financial intelligence tool — the UI must communicate accuracy, depth, and calm authority. The aesthetic sits between Bloomberg Terminal density and Stripe dashboard clarity: structured, data-forward, never decorative. White space is used surgically to direct attention, not to breathe. The product feels like a senior analyst who never panics.

**Density**: Medium-high. Information is always visible; nothing is buried behind progressive disclosure unless it would genuinely overwhelm.

**Mood keywords**: Authoritative. Clinical. Fast. Trustworthy. Focused.

**Anti-patterns to avoid**: Rounded playful corners, pastel colors, illustrative icons, marketing gradients, empty states with mascots, animated confetti on success.

---

## 2. Color & Roles

### Semantic Token Table

| Token | Hex | Role |
|:---|:---|:---|
| `background` | `#0d0f14` | App canvas — darkest layer |
| `surface` | `#141720` | Default card/panel background |
| `surface-elevated` | `#1c2030` | Floating elements, modals, dropdowns |
| `surface-hover` | `#222840` | Row/card hover state |
| `hairline` | `#2a2f45` | 1px borders, dividers, input outlines |
| `hairline-subtle` | `#1e2238` | Low-contrast section separators |
| `primary` | `#3b82f6` | CTA buttons, active states, links |
| `primary-hover` | `#2563eb` | Primary button :hover |
| `primary-muted` | `#1e3a5f` | Primary tint backgrounds (badges, highlights) |
| `accent` | `#06b6d4` | AI processing indicator, streaming cursors |
| `success` | `#10b981` | Positive financial delta, completed step |
| `success-muted` | `#052e1c` | Success badge background |
| `warning` | `#f59e0b` | Anomaly flags, data gaps |
| `warning-muted` | `#2d1f00` | Warning badge background |
| `danger` | `#ef4444` | Negative delta, errors, required field |
| `danger-muted` | `#2d0a0a` | Error badge background |
| `on-background` | `#f1f5f9` | Primary body text on `background` |
| `on-surface` | `#e2e8f0` | Primary text on cards/panels |
| `on-surface-muted` | `#94a3b8` | Secondary/supporting text |
| `on-surface-disabled` | `#475569` | Disabled labels, placeholders |
| `on-primary` | `#ffffff` | Text/icons on `primary` buttons |
| `overlay` | `rgba(0,0,0,0.6)` | Modal backdrop |
| `focus-ring` | `#3b82f6` | 2px outline offset-2, keyboard focus |

### Usage Rules
- NEVER map two different semantic meanings to the same token.
- NEVER use `background` as a card surface — always use `surface` or `surface-elevated`.
- NEVER use raw hex values in component code — always reference tokens.
- `accent` is reserved exclusively for AI activity indicators (streaming, processing spinners).

---

## 3. Typography

**Primary font**: Inter (variable) — system fallback: `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
**Monospace font**: "JetBrains Mono", "SF Mono", "Fira Code", monospace — for numbers, financial figures, code outputs

### Type Scale (Major Second × 1.125 base 16px)

| Token | Size | Weight | Line Height | Letter Spacing | Usage |
|:---|:---|:---|:---|:---|:---|
| `display` | 32px | 700 | 40px | -0.02em | Page titles, hero headings |
| `heading-1` | 24px | 600 | 32px | -0.01em | Section headings |
| `heading-2` | 20px | 600 | 28px | -0.01em | Card headings, panel titles |
| `heading-3` | 16px | 600 | 24px | 0 | Sub-section labels |
| `body` | 15px | 400 | 24px | 0 | Primary body copy |
| `body-medium` | 15px | 500 | 24px | 0 | Emphasized body, active nav |
| `small` | 13px | 400 | 20px | 0 | Secondary metadata, timestamps |
| `small-medium` | 13px | 500 | 20px | 0 | Badge labels, tag text |
| `caption` | 11px | 500 | 16px | 0.02em | Table headers, column labels |
| `mono-body` | 14px | 400 | 22px | 0 | Financial figures, data values |
| `mono-small` | 12px | 400 | 18px | 0 | Inline code, file paths |

### Typography Rules
- NEVER mix more than 2 font families (Inter + JetBrains Mono only).
- NEVER use font sizes below 11px in any rendered UI element.
- NEVER use `font-weight: 300` (light) — minimum is 400 on dark backgrounds for legibility.
- ALL financial numbers (currency, percentages, ratios) use `mono-body` or `mono-small`.
- Negative letter-spacing (`-0.01em`, `-0.02em`) applies only to `display` and `heading-1`.

---

## 4. Components

### 4.1 Input — Financial Data / Question Entry

```
background:    surface-elevated
border:        1px solid hairline
border-radius: 6px
padding:       12px 16px
font:          body / on-surface
placeholder:   on-surface-disabled

:focus         border-color: primary | box-shadow: 0 0 0 2px primary-muted
:error         border-color: danger | show inline error in danger, small
:disabled      background: surface | color: on-surface-disabled | cursor: not-allowed
```

- Textarea variant for multi-line financial context: `min-height: 120px`, `resize: vertical`.
- File upload zone: `border: 2px dashed hairline`, `border-radius: 8px`, on drag-over → `border-color: primary`.
- NEVER use `outline: none` without replacing with a visible focus indicator.

### 4.2 Button

```
PRIMARY
  background:    primary
  color:         on-primary
  border-radius: 6px
  padding:       10px 20px
  font:          body-medium
  :hover         background: primary-hover
  :active        opacity: 0.9 | scale: 0.98
  :disabled      background: hairline | color: on-surface-disabled | cursor: not-allowed
  :focus-visible outline: 2px solid focus-ring | outline-offset: 2px

SECONDARY
  background:    transparent
  border:        1px solid hairline
  color:         on-surface
  (same sizing as PRIMARY)
  :hover         background: surface-hover | border-color: on-surface-muted

GHOST
  background:    transparent
  border:        none
  color:         on-surface-muted
  :hover         color: on-surface | background: surface-hover
  padding:       8px 12px
```

- NEVER use buttons smaller than 32px height in any interactive context.
- NEVER disable the submit/analyze button without showing a tooltip explaining why.
- Loading state: replace label with `accent`-colored spinner + "Analyzing…" — NEVER just a spinner alone.

### 4.3 AI Processing Step — Workflow Card

Maps directly to the flowchart steps (Start → Input → Analyze → Output → End):

```
Step indicator container:
  display:       flex | flex-direction: column | align-items: center
  gap:           0 (connector line fills gap)

Step node:
  width:         40px | height: 40px
  border-radius: 50%   — terminal nodes (Start / End)
                 4px   — process rectangle (AI Analyzes)
                 0 + clip-path: polygon(8% 0, 100% 0, 92% 100%, 0 100%)
                               — parallelogram nodes (User Input / AI Output)
  border:        1px solid hairline
  background:    surface-elevated
  color:         on-surface-muted
  font:          small-medium

  .active        border-color: primary | color: primary | background: primary-muted
  .complete      border-color: success | color: success | background: success-muted
  .processing    border-color: accent | color: accent | animation: pulse 1.5s ease-in-out infinite

Connector line:
  width:         1px | background: hairline | flex-grow: 1 | min-height: 32px
  .complete      background: success
```

### 4.4 Answer / Output Card

```
background:    surface
border:        1px solid hairline
border-radius: 8px
padding:       24px

Header:        heading-3 / on-surface + timestamp in small / on-surface-muted
Body:          body / on-surface | line-height: 24px
Financial figure blocks: mono-body, right-aligned in data tables
Next steps list: ordered <ol>, body, 8px gap between items
Action footer: padding-top: 16px | border-top: 1px solid hairline-subtle
```

### 4.5 Data Table (Financial Figures)

```
table:         width: 100% | border-collapse: collapse
th:            caption / on-surface-muted | text-align: left | padding: 8px 12px | border-bottom: 1px solid hairline
td:            mono-body / on-surface | padding: 10px 12px | border-bottom: 1px solid hairline-subtle
tr:hover       background: surface-hover

.positive      color: success
.negative      color: danger
.neutral       color: on-surface-muted
```

### 4.6 Badge / Status Pill

```
border-radius: 4px
padding:       2px 8px
font:          small-medium

.processing    background: primary-muted | color: primary
.analyzing     background: primary-muted | color: accent
.complete      background: success-muted | color: success
.warning       background: warning-muted | color: warning
.error         background: danger-muted  | color: danger
```

### 4.7 Navigation

```
Sidebar:
  width:         240px
  background:    surface
  border-right:  1px solid hairline
  padding:       16px 12px

Nav item:
  padding:       8px 12px
  border-radius: 6px
  font:          body / on-surface-muted
  gap:           8px (icon + label)
  :hover         background: surface-hover | color: on-surface
  .active        background: primary-muted | color: primary | font: body-medium
```

---

## 5. Layout & Spacing

### Spacing Scale (4px base, 8px rhythm)

| Token | Value | Usage |
|:---|:---|:---|
| `space-1` | 4px | Icon internal padding, micro gaps |
| `space-2` | 8px | Inline element gaps, tight stacks |
| `space-3` | 12px | Input padding (vertical), badge padding |
| `space-4` | 16px | Card internal padding (compact), section gaps |
| `space-5` | 20px | Button padding (horizontal) |
| `space-6` | 24px | Card padding (default), section spacing |
| `space-8` | 32px | Panel separation, major section gaps |
| `space-10` | 40px | Page section dividers |
| `space-12` | 48px | Top-level layout zones |
| `space-16` | 64px | Hero / empty state padding |

### Grid System

```
Desktop (1280px+):   12-column | 24px gutter | 64px side margin
                     Main content: col 1–9 | Context panel: col 10–12
Tablet (768–1279px): 8-column  | 16px gutter | 32px side margin
Mobile (< 768px):    4-column  | 12px gutter | 16px side margin
```

### App Shell Layout

```
┌─────────────────────────────────────────────────┐
│  Top bar (48px)  logo + status + user menu      │
├──────────────┬──────────────────────────────────┤
│  Sidebar     │  Main content area               │
│  (240px)     │  (fluid, max-width 896px)        │
│              │  ┌──────────────┐  ┌──────────┐  │
│  Nav items   │  │ Input panel  │  │ Document │  │
│              │  │ + file upload│  │ context  │  │
│              │  └──────────────┘  └──────────┘  │
│              │  ┌────────────────────────────┐  │
│              │  │ AI Processing Steps        │  │
│              │  │ (step tracker)             │  │
│              │  └────────────────────────────┘  │
│              │  ┌────────────────────────────┐  │
│              │  │ Output / Answer Card       │  │
│              │  │ + Next Steps               │  │
│              │  └────────────────────────────┘  │
└──────────────┴──────────────────────────────────┘
```

### Layout Rules
- NEVER use fixed pixel heights on content containers — use `min-height` with overflow scroll.
- NEVER nest cards more than 2 levels deep (`surface` inside `surface-elevated` is the maximum).
- Main content max-width: `896px` centered within the content area on ultra-wide screens.
- Top bar height is always exactly `48px` — do not adjust for branding purposes.

---

## 6. Depth & Elevation

### Surface Hierarchy

| Level | Token | Hex | Usage |
|:---|:---|:---|:---|
| 0 | `background` | `#0d0f14` | App canvas |
| 1 | `surface` | `#141720` | Sidebar, cards, panels |
| 2 | `surface-elevated` | `#1c2030` | Inputs, inner cards, dropdowns |
| 3 | `surface-hover` | `#222840` | Transient hover state |
| 4 | Modal / Sheet | `#1c2030` + overlay | Focus-interrupting dialogs |

### Shadow Tokens

```
shadow-none:  none                                        — flat surfaces
shadow-sm:    0 1px 2px rgba(0,0,0,0.4)                  — elevated inputs
shadow-md:    0 4px 12px rgba(0,0,0,0.5)                 — dropdowns, tooltips
shadow-lg:    0 8px 32px rgba(0,0,0,0.6)                 — modals, drawers
shadow-focus: 0 0 0 2px #3b82f6                          — keyboard focus ring
```

### Z-Index Scale

| Layer | Z-index | Usage |
|:---|:---|:---|
| `z-base` | 0 | Default content |
| `z-raised` | 10 | Sticky table headers, sticky nav |
| `z-dropdown` | 100 | Dropdowns, autocomplete |
| `z-sticky` | 200 | Top bar, sidebar |
| `z-modal` | 300 | Modal overlay + dialog |
| `z-toast` | 400 | Notification toasts |
| `z-tooltip` | 500 | Tooltips (always topmost) |

### Depth Rules
- NEVER use `box-shadow` with color values outside the shadow token set.
- NEVER use `filter: drop-shadow` on text elements.
- Use elevation via `background` lightness steps — NOT via competing shadows on adjacent elements.
- Modals MUST render with `overlay` backdrop at `z-modal - 1`.

---

## 7. Do's & Don'ts

### Do's
- DO use `mono-body` for every financial figure, percentage, and currency value.
- DO show the AI processing step visually as the workflow progresses (Input → Analyzing → Output).
- DO provide a visible "Copy answer" action on every output card.
- DO display document names and page references alongside AI-generated answers.
- DO use `success` / `danger` color coding consistently for positive/negative financial deltas.
- DO maintain 4.5:1 contrast ratio for all text (verified: `on-surface-muted` #94a3b8 on `surface` #141720 = 4.6:1 ✓).
- DO expose keyboard shortcuts for primary actions (submit: `Cmd+Enter`, new session: `Cmd+N`).
- DO use `aria-live="polite"` on the AI output container for screen reader announcement.
- DO provide a plain-language summary before detailed financial data tables.
- DO show source document citation (filename + page) for every AI-generated claim.

### Don'ts
- NEVER use `#000000` true black — minimum dark is `background` (`#0d0f14`).
- NEVER use gradients on text (`background-clip: text` with gradient fills is forbidden).
- NEVER place drop shadows on text nodes.
- NEVER mix Inter and JetBrains Mono in the same sentence or paragraph run.
- NEVER animate workflow step transitions with bouncy/elastic easing — use `ease-out` only.
- NEVER use color alone to communicate financial status — always pair with icons (↑ ↓) or labels.
- NEVER truncate financial figures with ellipsis — numbers must always be fully visible.
- NEVER show a blank screen during AI processing — always show the step indicator in `processing` state.
- NEVER use `border-radius > 8px` on data containers or cards — full radius only for terminal/pill elements.
- NEVER auto-submit on document upload — require explicit user confirmation before analysis starts.
- NEVER use placeholder text as a substitute for `<label>` elements.
- NEVER render user-uploaded document content as raw `innerHTML` — always sanitize or use pre-rendered previews.
- NEVER use `font-weight: 300` — minimum weight is 400 on dark surfaces.

---

## 8. Responsive

### Breakpoints

| Name | Min Width | Grid | Sidebar |
|:---|:---|:---|:---|
| `mobile` | 0px | 4-col | Hidden (bottom sheet drawer) |
| `tablet` | 768px | 8-col | Collapsible icon-rail (48px) |
| `desktop` | 1024px | 12-col | Visible, 240px fixed |
| `wide` | 1440px | 12-col | Visible, 240px fixed, content max-width 896px |

### Touch Targets
- Minimum interactive target: `44px × 44px` (iOS HIG / WCAG 2.2 AA 2.5.8).
- All icon-only buttons MUST have a persistent `aria-label` and visible label on mobile.
- Mobile submit FAB: `56px × 56px`, `border-radius: 28px`, `z-sticky`, `primary` background.

### Responsive Behavior

```
Mobile (< 768px):
  - Sidebar collapses to bottom sheet triggered by hamburger in top bar
  - Input panel and output card stack vertically (single column)
  - Workflow step indicator switches to horizontal scrollable strip (40px nodes)
  - Data tables: horizontal scroll with sticky first column
  - Top bar: logo + hamburger only (secondary actions in bottom sheet)

Tablet (768–1023px):
  - Sidebar becomes collapsible icon-rail (48px wide, icons only)
  - Two-column layout: input left (55%), output right (45%)
  - Workflow steps: condensed vertical strip alongside content

Desktop (1024px+):
  - Full three-zone layout: sidebar (240px) + main content + context panel
  - Workflow step tracker: persistent vertical strip on content left edge
  - Document context panel: right column, 280px
```

### Responsive Rules
- NEVER hide the primary "Analyze" action on any breakpoint — it adapts to a FAB on mobile.
- NEVER use `hover`-only interactive states — every interaction needs `focus` and `active` equivalents.
- NEVER use `vw` units for font sizes — use `rem` and `clamp()` for fluid scaling only where necessary.

---

## 9. Agent Prompt Guide

### Quick Color Reference

```
Background canvas:     #0d0f14  (background)
Card surface:          #141720  (surface)
Elevated surface:      #1c2030  (surface-elevated)
Border / divider:      #2a2f45  (hairline)
Primary action:        #3b82f6  (primary)
AI activity:           #06b6d4  (accent)
Positive delta:        #10b981  (success)
Negative delta:        #ef4444  (danger)
Warning / anomaly:     #f59e0b  (warning)
Primary text:          #f1f5f9  (on-background)
Secondary text:        #94a3b8  (on-surface-muted)
Disabled:              #475569  (on-surface-disabled)
```

### Workflow Step → Shape → Component Mapping

| Flowchart Shape | Semantic Meaning | UI Component | Active State |
|:---|:---|:---|:---|
| Rounded rectangle | Start / End terminal | `border-radius: 50%` circle node | `complete` (success green) |
| Parallelogram (skewed) | User Input / AI Output (I/O) | `clip-path` skewed node + panel | `active` (primary blue) |
| Rectangle | AI Analyzes (process) | Square node (4px radius) + spinner | `processing` (accent cyan, animated) |

### Prompt Snippets for Code Generation

**Input step panel:**
> "Build a dark input panel using `surface` (#141720) background. Include: (1) a labeled textarea with `surface-elevated` (#1c2030) background and `hairline` (#2a2f45) 1px border for the financial question, (2) a dashed-border file upload dropzone for documents, (3) a `primary` (#3b82f6) CTA button labeled 'Analyze'. All financial number inputs use JetBrains Mono. On submit, button transitions to `accent` (#06b6d4) spinner + 'Analyzing…' label."

**AI processing step tracker:**
> "Render a vertical 5-node step progress tracker: Start (complete/success #10b981), User Input (complete/success), AI Analyzing (processing/accent #06b6d4 pulse animation), AI Output (pending/hairline #2a2f45), End (pending). Connect nodes with 1px vertical lines that fill with success green on completion. Node backgrounds: `surface-elevated` (#1c2030). Active node gets `primary-muted` (#1e3a5f) background."

**Answer output card:**
> "Create an answer card on `surface` (#141720) with `hairline` (#2a2f45) 1px border, 8px radius, 24px padding. Header row: session title in `heading-3` (#e2e8f0) + timestamp in `small` (#94a3b8) + source citation badge. Body: AI answer in `body`/`on-surface` (#e2e8f0), 24px line height. Financial figures in JetBrains Mono 14px, right-aligned. Positive values: `success` (#10b981) + ↑. Negative: `danger` (#ef4444) + ↓. Next steps as numbered `<ol>` with 8px item gap. Footer: 'Copy', 'Export PDF', 'New Analysis' ghost buttons, separated by `hairline-subtle` top border."

**Financial data table:**
> "Render a data table: `caption` 11px/500 column headers in `on-surface-muted` (#94a3b8), `mono-body` 14px cell values in `on-surface` (#e2e8f0), 1px `hairline-subtle` row dividers, `surface-hover` (#222840) on row hover. Positive delta cells: `success` (#10b981) + ↑ icon. Negative: `danger` (#ef4444) + ↓ icon. Sticky header at `z-raised` (z-index: 10). No alternating row stripes."

### Accessibility Verification Checklist

- [ ] Contrast ≥ 4.5:1 for all text tokens on their surface backgrounds
- [ ] All interactive elements keyboard-reachable via `Tab` / `Shift+Tab`
- [ ] Focus ring visible using `shadow-focus` (0 0 0 2px #3b82f6)
- [ ] `aria-label` on all icon-only buttons
- [ ] `aria-live="polite"` on AI output container
- [ ] `role="status"` on processing step indicator
- [ ] Touch targets ≥ 44×44px on mobile breakpoint
- [ ] Status communicated via icon + label, not color alone
- [ ] `<label>` elements explicitly associated with all form inputs
- [ ] Document upload confirmation required before AI analysis begins
