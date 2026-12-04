<div align="center">

# s7ui

**Apple System 7-style components for [shadcn/ui](https://ui.shadcn.com).**
A React and Tailwind component library that brings back the classic Mac OS desktop of 1991: windows, menus, file browser views, desk accessories, control panels and a bomb that catches your React errors. 1-bit, drawn pixel by pixel, accessible, and copy-pasted into your project by the shadcn CLI.

[Docs and live demo](https://s7ui.nijland.cc) · [Components](#components) · [Quick start](#quick-start) · [Conventions](CONVENTIONS.md)

<!-- screenshot:start -->
<img src=".github/assets/desktop.png" alt="s7ui, Apple System 7-style React components: a classic Mac OS desktop with a menu bar, a Read Me window and a file browser listing every component" width="900">
<!-- screenshot:end -->

</div>

## Why

s7ui recreates the look and feel of Apple's System 7, the classic Macintosh operating system from 1991, as a modern shadcn/ui registry. Most retro UI kits are a stylesheet that looks right in a screenshot and falls apart under a keyboard. s7ui is a shadcn registry: you get the source of every component in your own repo, built on Radix primitives, with the classic look done properly:

- **One pixel scale.** Every line is 1 CSS px, every icon and glyph is drawn on the pixel grid with a tiny `<Bitmap>` renderer, every pattern is an 8×8 tile.
- **Original artwork.** No Apple icons, fonts or sounds. Two bitmap fonts, the icon set, the alert icons and the screensaver sprites are drawn from scratch for this project.
- **Behaviour, not just looks.** Only the front window is active. Double-click a title bar to roll it up, drag the grow box to resize a window and the column dividers to resize list columns. Menus invert while open, buttons while pressed, and nothing has a hover state.
- **Accessible.** Keyboard first, visible focus, Windows High Contrast, reduced motion, screen-reader names for every glyph. The default density keeps the classic 18–20px sizes and does not meet WCAG 2.5.8 (Target Size, AA); `comfortable` density (and touch screens) does.
- **Portable.** Works in any React 19 + Tailwind v4 app: Next.js, Vite, Inertia/Laravel. No `next/*` imports.

## Quick start

s7ui is a [shadcn registry](https://ui.shadcn.com/docs/registry). Start from a project with shadcn set up (`pnpm dlx shadcn@latest init`), then add the registry to `components.json`. Any style works, Radix (`radix-*`) or Base UI (`base-*`): s7ui's components are built on Radix and bring the `radix-ui` package with them.

```json
{
  "registries": {
    "@s7ui": "https://s7ui.nijland.cc/r/{name}.json"
  }
}
```

Install the theme and the fonts, then any component:

```bash
pnpm dlx shadcn@latest add @s7ui/theme @s7ui/fonts
pnpm dlx shadcn@latest add @s7ui/window @s7ui/menubar @s7ui/desktop
```

> Some items share a name with shadcn's own components (`button`, `select`, `dialog`, …) and install to the same paths. The CLI asks before it overwrites a file.

```tsx
import { Desktop } from "@/components/retro/desktop"
import { Window } from "@/components/retro/window"

export default function Page() {
  return (
    <Desktop pattern="gray">
      <Window windowId="readme" title="Read Me" zoomable draggable onClose={() => {}}>
        <p className="p-4">Welcome to the desktop.</p>
      </Window>
    </Desktop>
  )
}
```

## Components

<!-- components:start -->
<!-- prettier-ignore-start -->
123 items.

### Theme and fonts

| Item | What it is |
| --- | --- |
| [`theme`](https://s7ui.nijland.cc/docs/theme) | 1-bit tokens, the 16-colour palette, file label colours, 8×8 desktop patterns, density tokens, forced-colours support, the colour appearance ([data-s7-appearance=color] role tokens) and the chrome utilities (stripes, checker, dotted lines, frames, s7-titlebar, s7-titlebar-stripes, s7-scroll-track, font-chrome, font-text). |
| [`fonts`](https://s7ui.nijland.cc/docs/fonts) | s7 Chrome (bold) and s7 Text (regular): original 1-bit bitmap fonts drawn on a 12px grid, with @font-face rules and the woff2 inlined. SIL OFL 1.1. |

### Primitives

| Item | What it is |
| --- | --- |
| [`bitmap`](https://s7ui.nijland.cc/docs/bitmap) | Draw crisp pixel art from rows of characters. |
| [`pixel-glyphs`](https://s7ui.nijland.cc/docs/pixel-glyphs) | Close box, zoom box, grow box, scroll arrows, pop-up and submenu triangles, check X, menu check and radio dot. |
| [`pixel-icons`](https://s7ui.nijland.cc/docs/pixel-icons) | 259 small 1-bit icons for buttons, menus and badges, named like lucide-react (SearchIcon, ChevronDownIcon, Trash2Icon…): arrows, actions, status, files, mail and chat, people, media, commerce, charts, places, devices, text editing, layout and everyday objects. Drawn 10px tall (8px status marks) on even boxes so they centre on whole pixels; named exports only, so a bundler keeps just the icons you use. |
| [`pixel-snap`](https://s7ui.nijland.cc/docs/pixel-snap) | Keeps bitmap labels on whole device pixels: &lt;PixelSnap /> (or the usePixelSnap ref) moves a centred label's text to the nearest whole pixel by trading up to half a pixel of padding, so the face never smears into gray at 1x. |
| [`button`](https://s7ui.nijland.cc/docs/button) | Push button that inverts while pressed; the default button carries the thick ring. |
| [`scroll-area`](https://s7ui.nijland.cc/docs/scroll-area) | Scroll bars in the System 7 style over native scrolling: arrows with a stem, checker track, square thumb, grow box. |
| [`title-bar-box`](https://s7ui.nijland.cc/docs/title-bar-box) | The 11×11 close and zoom box with a pressed state and a 24px hit area, for windows, dialogs and notes. |
| [`checkbox`](https://s7ui.nijland.cc/docs/checkbox) | 12×12 check box with an X when checked, a bar when indeterminate and a doubled frame while pressed. |
| [`radio-group`](https://s7ui.nijland.cc/docs/radio-group) | Radio buttons drawn on the pixel grid: a 12px stepped circle with a 6px dot. |
| [`label`](https://s7ui.nijland.cc/docs/label) | Control label in the chrome face that grays out next to a disabled control. |
| [`input`](https://s7ui.nijland.cc/docs/input) | Text field with a 1px black frame that doubles while it has focus. |
| [`textarea`](https://s7ui.nijland.cc/docs/textarea) | Multi-line text field with a System 7-style frame and a 2px focus frame. |
| [`select`](https://s7ui.nijland.cc/docs/select) | Pop-up menu: framed box with a down triangle; the menu opens over it with a check mark and inverted highlight. |
| [`native-select`](https://s7ui.nijland.cc/docs/native-select) | The pop-up menu look on a native &lt;select> for plain forms. |
| [`slider`](https://s7ui.nijland.cc/docs/slider) | Control-panel slider: 1px line, optional tick marks and a pixel pointer thumb. |
| [`progress`](https://s7ui.nijland.cc/docs/progress) | Progress bar with a 1px frame, gray or blue fill and an animated barber pole for unknown durations. |
| [`separator`](https://s7ui.nijland.cc/docs/separator) | Solid or gray dotted 1px separator, horizontal or vertical. |
| [`group-box`](https://s7ui.nijland.cc/docs/group-box) | Fieldset with a 1px frame and its title cut into the top line. |
| [`kbd`](https://s7ui.nijland.cc/docs/kbd) | Key caps and menu-style shortcuts (⌘K) with pixel-drawn modifier signs. |
| [`switch`](https://s7ui.nijland.cc/docs/switch) | On/off switch drawn as a 1991 control: a small rounded track with a square knob that jumps right and checkers the track when on. |
| [`toggle`](https://s7ui.nijland.cc/docs/toggle) | Two-state push button that stays inverted while on; rounded or square-cornered tool style. |
| [`toggle-group`](https://s7ui.nijland.cc/docs/toggle-group) | Toggles joined into one strip with shared borders, like a paint program's tool strip; single or multiple choice. |
| [`button-group`](https://s7ui.nijland.cc/docs/button-group) | Push buttons, fields and pop-ups joined into one strip that shares its 1px borders, with label cells and dividers. |
| [`input-group`](https://s7ui.nijland.cc/docs/input-group) | Text field with prefixes, units, key caps or small buttons inside one 1px frame that doubles while it has focus. |
| [`input-otp`](https://s7ui.nijland.cc/docs/input-otp) | One-time code field: joined character boxes in the chrome face with a thin caret that blinks on and off. |
| [`field`](https://s7ui.nijland.cc/docs/field) | Form layout in the manner of a dialog: chrome-face labels, gray help text and red errors after a small stop sign. |
| [`form`](https://s7ui.nijland.cc/docs/form) | react-hook-form helpers (Form, FormField, FormItem, FormControl, FormMessage…) wired for s7ui fields and error text. |
| [`command`](https://s7ui.nijland.cc/docs/command) | Command menu drawn as a Find dialog over a menu: framed search field with a magnifier, inverting items and glyph shortcuts. |
| [`combobox`](https://s7ui.nijland.cc/docs/combobox) | Pop-up menu you can type into: the pop-up box opens a searchable menu with a check mark on the chosen item. |
| [`calendar`](https://s7ui.nijland.cc/docs/calendar) | Desk calendar on the pixel grid: chrome-face month between little arrow boxes, 1px day grid, framed today, inverted selection, checkered ranges. |
| [`date-picker`](https://s7ui.nijland.cc/docs/date-picker) | Date field that reads like a date in an info window and opens the desk calendar below it. |
| [`modifier-glyphs`](https://s7ui.nijland.cc/docs/modifier-glyphs) | Pixel-drawn ⌘ ⌥ ⇧ ⌃ signs and &lt;Shortcut keys="⌥⌘W" /> with spoken text for screen readers. |
| [`menubar`](https://s7ui.nijland.cc/docs/menubar) | A menu bar in the System 7 style: 20px (44px on touch), titles invert while open, framed menus with ⌘ shortcuts, dotted separators, submenus, check marks, an icon trigger for your logo and the application menu, a right-hand slot and a live clock. |
| [`dropdown-menu`](https://s7ui.nijland.cc/docs/dropdown-menu) | A System 7-style menu from any trigger: 1px frame and shadow, items that invert while highlighted, ⌘ shortcuts, dotted separators, check marks and submenus. |
| [`context-menu`](https://s7ui.nijland.cc/docs/context-menu) | A System 7-style menu at the pointer on right-click or long-press, with the same look as the menu bar. |
| [`dialog`](https://s7ui.nijland.cc/docs/dialog) | Modal dialog in a System 7-style modal frame, a third of the way down the screen and without dimming, plus a movable variant with a striped title bar you can drag. |
| [`alert-dialog`](https://s7ui.nijland.cc/docs/alert-dialog) | An alert in the System 7 style: modal frame, 32×32 icon top-left, message beside it, buttons bottom-right with the default button's thick ring. |
| [`tooltip`](https://s7ui.nijland.cc/docs/tooltip) | A small Balloon Help-style tooltip: rounded white balloon with a 1px frame, 1px shadow and a pixel tail. |
| [`card`](https://s7ui.nijland.cc/docs/card) | A white panel with a 1px black frame and a 1px hard shadow, with shadcn/ui's Card API (header, title, description, action, content, footer). variant="window" turns the title into a striped title bar; size="sm" tightens the spacing. |
| [`accordion`](https://s7ui.nijland.cc/docs/accordion) | Radix Accordion with list-view disclosure triangles in the Finder style: hollow ▸ and ▾ with the in-between frame after a click, filled while pressed. Content appears at once or unrolls in four hard steps (reveal="stepped"). |
| [`alert`](https://s7ui.nijland.cc/docs/alert) | Inline callout with shadcn/ui's Alert API: a framed box with the alert icon top-left. Variants default, info (note), warning (caution) and destructive (stop, in the heavy alert frame); size="sm" uses original 16px icons. |
| [`aspect-ratio`](https://s7ui.nijland.cc/docs/aspect-ratio) | Radix AspectRatio with shadcn/ui's API: keeps content at a fixed width-to-height ratio. It draws nothing itself; frame it with s7-frame and fill it with a checker or a dithered image. |
| [`avatar`](https://s7ui.nijland.cc/docs/avatar) | Radix Avatar as a square 1-bit portrait frame (24, 32 or 40px) with shadcn/ui's API, badge and group. The fallback shows initials in the chrome face on a sparse dither; dither renders the photo as an Atkinson dither, dither="filter" with a CSS grayscale filter. |
| [`badge`](https://s7ui.nijland.cc/docs/badge) | Small square tag in the chrome face with a 1px frame, with shadcn/ui's variants (default inverted, secondary, outline, destructive, ghost, link) and asChild. label="hot" etc. adds a file label dot. |
| [`skeleton`](https://s7ui.nijland.cc/docs/skeleton) | Loading placeholder drawn as the 50% checker, with a lighter dithered band that marches across one pixel per step. Static under prefers-reduced-motion. |
| [`spinner`](https://s7ui.nijland.cc/docs/spinner) | Busy indicator: a ring of eight dots with a solid head and a dithered tail, in eight 16×16 bitmap frames stepped by CSS. role="status" with a visually hidden label; still under prefers-reduced-motion. |
| [`empty`](https://s7ui.nijland.cc/docs/empty) | Empty state with shadcn/ui's API (header, media, title, description, content): a 32px icon in a dotted frame, the title in the chrome face and actions below. |
| [`item`](https://s7ui.nijland.cc/docs/item) | List row with media, title, description and actions, with shadcn/ui's Item API (variants default, outline, muted; sizes default, sm, xs). As a link it inverts while pressed and when selected or current. |
| [`tabs`](https://s7ui.nijland.cc/docs/tabs) | Folder tabs with 1px frames, rounded tops and labels in the chrome face; the active tab stands taller and joins the framed panel. Vertical orientation and a quiet underlined line variant. |
| [`breadcrumb`](https://s7ui.nijland.cc/docs/breadcrumb) | A folder path: 16px folder icons and names in the text face, divided by small black triangles; the current folder is drawn open. Names invert while pressed. |
| [`pagination`](https://s7ui.nijland.cc/docs/pagination) | Page numbers as a row of push buttons; the current page stays inverted. Previous and Next carry small triangles. |
| [`navigation-menu`](https://s7ui.nijland.cc/docs/navigation-menu) | Site navigation drawn as a menu bar: chrome-face titles that invert while open and panels framed like menus that drop straight under their title. The current link carries a check mark. |
| [`sidebar`](https://s7ui.nijland.cc/docs/sidebar) | shadcn's sidebar system as a source list: a white panel with a 1px divider, rows of 16px icons and names, the selected row inverted. Folds to an icon rail with balloon tooltips, becomes a sheet on small screens, ⌘B toggles it. |
| [`sheet`](https://s7ui.nijland.cc/docs/sheet) | A window that slides in from an edge in a few hard steps (none under reduced motion): striped title bar, close box, 1px frame on the inner side and a sparse dither over the page. |
| [`drawer`](https://s7ui.nijland.cc/docs/drawer) | A window pulled up from the bottom edge: a striped title bar with a checker grip to drag, stepped slide, sparse dither over the page. Built on vaul. |
| [`resizable`](https://s7ui.nijland.cc/docs/resizable) | Split panes with a classic splitter: a 1px double line, an optional framed grip with three ridges, filled in while dragged. Keyboard resizable. |
| [`popover`](https://s7ui.nijland.cc/docs/popover) | A popover drawn as a floating palette: 1px frame, 1px hard shadow, square corners, no tail. `titleBar` adds a palette's short striped bar with a tiny close box. |
| [`hover-card`](https://s7ui.nijland.cc/docs/hover-card) | A hover card drawn as a Balloon Help balloon: rounded 1px frame, 1px shadow and a pixel tail pointing at the trigger. |
| [`table`](https://s7ui.nijland.cc/docs/table) | A table in the style of a Finder list: column titles in the chrome face over a 1px rule, the sorted column underlined via aria-sort, rows at the list row height with no lines, and a selected row that inverts only its first text cell. |
| [`chart`](https://s7ui.nijland.cc/docs/chart) | A dependency-free pixel chart kit: BarChart, LineChart, AreaChart, PieChart and Sparkline rasterised onto the 1px grid and filled with 8×8 one-bit patterns (or the 16-colour palette), with ticked axes, dotted grid lines, a pattern legend, a framed tooltip with selection handles, arrow-key reading and a hidden data table for screen readers. |
| [`sonner`](https://s7ui.nijland.cc/docs/sonner) | Toasts as small notification windows: a modeless 1px frame with a striped mini title bar and close box, an original 16×16 icon per type, the title in the chrome face and action and cancel as push buttons. Top right and expanded by default. |
| [`carousel`](https://s7ui.nijland.cc/docs/carousel) | shadcn's Embla carousel with scroll-bar arrows for previous and next (hollow, filled while pressed, empty at the ends) and a CarouselIndicator that reads "3 / 12". |
| [`list-box`](https://s7ui.nijland.cc/docs/list-box) | The classic scrolling list: a 1px-framed box with an s7 scroll bar, 16px icons, whole-row inverted selection, single or multiple selection (Shift, ⌘, drag), type-ahead and an ARIA listbox with aria-activedescendant. |
| [`little-arrows`](https://s7ui.nijland.cc/docs/little-arrows) | The up/down stepper drawn on the pixel grid: each half inverts while pressed and repeats while held. NumberStepper pairs it with a spinbutton field with min, max, step and keyboard stepping. |
| [`disclosure`](https://s7ui.nijland.cc/docs/disclosure) | A hollow triangle that turns from ▸ to ▾ (with the in-between frame, skipped under reduced motion) to show or hide a section. Built on Radix Collapsible. |

### Components

| Item | What it is |
| --- | --- |
| [`window`](https://s7ui.nijland.cc/docs/window) | Document window with active/inactive title bar, close and zoom boxes, window shade, a file-window header, scroll bars, dragging and an opt-in resizable grow box (outline while dragging, arrow keys, min/max, persistence). |
| [`alert-icons`](https://s7ui.nijland.cc/docs/alert-icons) | Original 32×32 Stop, Note, Caution and Bomb icons for alerts, and a 16×16 Balloon Help icon for the menu bar. |
| [`help-balloons`](https://s7ui.nijland.cc/docs/help-balloons) | Show Balloons / Hide Balloons: a provider with a persisted on/off switch, a menu item to toggle it and speech balloons on hover or focus that are always linked with aria-describedby. |
| [`icons`](https://s7ui.nijland.cc/docs/icons) | Original 32×32 desktop icons in the style of the classic Finder, with 16×16 small versions: folder (open and closed), document, stack of documents, application, hard disk, floppy, compact computer, trash (empty and full), mail and person card. Ink follows currentColor, so labels can tint them. |
| [`file-label`](https://s7ui.nijland.cc/docs/file-label) | The seven file labels (in the style of the classic Finder's) with renameable names, a stepped label dot, a dot-and-name tag and helpers that map a label to its label-* colour. |
| [`icon-view`](https://s7ui.nijland.cc/docs/icon-view) | Grid of icons as links or buttons: one selection (icon darkened, name inverted), roving tabindex, arrow keys and type-ahead, label tints. Works with any router link via linkAs. |
| [`list-view`](https://s7ui.nijland.cc/docs/list-view) | List view as a real table: sortable column titles (underlined, aria-sort), 16px icons, name-only selection, Label column, disclosure triangles for groups, resizable columns, keyboard navigation and a compact layout under 640px. |
| [`get-info`](https://s7ui.nijland.cc/docs/get-info) | Content of an info window in the style of the classic Get Info: big icon and name, right-aligned labels with colons, a Comments box (editable or read-only) and the Locked check box. |
| [`desktop-icon`](https://s7ui.nijland.cc/docs/desktop-icon) | 32×32 icon over a name label in a 44px hit area. Selected darkens the icon and inverts the label; click selects, double-click or Enter opens, or use it as a plain link. |
| [`trash`](https://s7ui.nijland.cc/docs/trash) | The Trash as a desktop icon, empty or full (bulging can, lid pushed up by paper). |
| [`about-panel`](https://s7ui.nijland.cc/docs/about-panel) | Data-driven "About This Computer"-style panel: big icon, version, total memory and largest unused block, then rows with icon, name, size and a memory bar. Labels and number format are replaceable. |
| [`sticky-note`](https://s7ui.nijland.cc/docs/sticky-note) | A pale yellow sticky note with a small close box; with pages it becomes a note pad with a page curl and a 2/4 indicator. |
| [`startup-screen`](https://s7ui.nijland.cc/docs/startup-screen) | Welcome box with a mascot, progress bar and extension icons parading along the bottom. Once per session, at most a second, skippable, skipped under reduced motion, aria-hidden over the content. |
| [`puzzle`](https://s7ui.nijland.cc/docs/puzzle) | A sliding-puzzle desk accessory in the spirit of the classic one: a 4×4 puzzle that is always solvable, with tiles as buttons, arrow-key moves and a "Solved in N moves" message. |
| [`file-dialog`](https://s7ui.nijland.cc/docs/file-dialog) | The standard file dialogs: a folder pop-up with the path to the Desktop, a list box of the folder, the current disk, Eject, Desktop, Open/Save and Cancel; Save adds a name field and New Folder. Driven by a virtual file tree, with type-ahead, ⌘↑/⌘↓ and Tab between list and field. |
| [`calculator`](https://s7ui.nijland.cc/docs/calculator) | A desk calculator in the spirit of the classic Calculator desk accessory: a display over a keypad of square, 1px-framed keys (C, E, =, *, /, -, +, ., 0–9) that invert while pressed. Immediate execution, repeated =, full keyboard input and results rounded for display, so 0.1 + 0.2 shows 0.3. |
| [`alarm-clock`](https://s7ui.nijland.cc/docs/alarm-clock) | A compact clock strip in the spirit of the classic Alarm Clock desk accessory: the time with ticking seconds and a disclosure that opens the date and an alarm row with hour and minute spin buttons, little arrows and an alarm-clock toggle. When the alarm goes off, onAlarm is called and the clock icon flashes. |
| [`keyboard-viewer`](https://s7ui.nijland.cc/docs/keyboard-viewer) | An on-screen keyboard in the spirit of the Key Caps desk accessory: a compact ANSI keyboard with square keycaps that invert while the physical keys are held, Shift and Option layers, a text field that shows what you type, and highlighted shortcuts. |
| [`clipboard-book`](https://s7ui.nijland.cc/docs/clipboard-book) | A page viewer in the spirit of the Scrapbook desk accessory: one clipping per page, a "3 of 12" counter with a type badge ("Picture", "Text") and a horizontal scroll bar to leaf through the pages. |
| [`application-menu`](https://s7ui.nijland.cc/docs/application-menu) | The application menu at the right end of the menu bar: the active application's small icon as the title, then Hide &lt;app>, Hide Others, Show All and the running applications with a check on the active one and dimmed icons for hidden ones. |
| [`control-panel`](https://s7ui.nijland.cc/docs/control-panel) | The shell of an early-'90s control panel: a fixed-size white panel cut into sections by 1px lines, each with an optional 32×32 icon in a left column and a title in the chrome face. One to three columns, sections that span columns, and an optional footer line for a version string. |
| [`pattern-editor`](https://s7ui.nijland.cc/docs/pattern-editor) | The desktop-pattern editor from a General Controls panel: an 8×8 fat-bits grid you click or drag to paint, a live preview tile, ◂ ▸ to step through the theme's patterns and "Set Desktop", which hands you { bits, css }: eight rows of "#"/"." and a ready 8×8 SVG data-URI tile. |
| [`general-controls`](https://s7ui.nijland.cc/docs/general-controls) | A General Controls panel: the desktop-pattern editor, Rate of Insertion Point Blinking (Slow / Medium / Fast, with a blinking caret preview), Menu Blinking (Off / 1 / 2 / 3, with a sample item that blinks) and the time and date. One controlled value with onChange. |
| [`sound-panel`](https://s7ui.nijland.cc/docs/sound-panel) | A Sound control panel: a vertical speaker-volume slider with ticks 0–7, the alert voices in a scrolling list that previews on select, and a "Play alert sounds" switch (off until the user turns it on). |
| [`labels-panel`](https://s7ui.nijland.cc/docs/labels-panel) | A Labels control panel: the seven file label colours, each with an editable name. onChange hands you all seven names to pass to FileLabelTag and fileLabelName(). |
| [`device-picker`](https://s7ui.nijland.cc/docs/device-picker) | A device chooser in the spirit of the early-'90s Chooser: device types as a scrolling column of 32×32 icons, the named devices of the chosen type in a list ("Select a printer:"), Background Printing and Network Active / Inactive switches and a small version string. Data-driven, with original printer, network-printer and file-server icons. |
| [`copy-progress`](https://s7ui.nijland.cc/docs/copy-progress) | The file copy progress dialog: items remaining, the item being copied, a progress bar (barber pole before it starts) and a Stop button in a title-less modal frame. Modeless; Esc and ⌘-period press Stop; a throttled polite live region keeps screen readers informed without flooding them. |
| [`find-file`](https://s7ui.nijland.cc/docs/find-file) | The Find dialog: "Find: [name]" with More Choices for a criteria row (name, size, kind, label or date modified; contains, starts with, is…), a search scope pop-up and an "all at once" check box. Find is the default button and calls onFind(criteria). As a form or in a modal dialog, with an original magnifier icon. |
| [`title-path-menu`](https://s7ui.nijland.cc/docs/title-path-menu) | ⌘-click (or Ctrl+click, right-click, Alt+↑) a window title to pop up the folder hierarchy as a menu with 16px icons, from the folder up to the disk; choosing one calls onNavigate(id). Wraps the title without taking over its own click. |
| [`shut-down`](https://s7ui.nijland.cc/docs/shut-down) | The shut-down sequence: open windows close one by one, then a white alert on black says it is now safe to switch off, then the picture collapses to a line and a dot like a tube switching off. Restart (or any key or click on the black screen) reopens the windows. Instant under reduced motion; focus is managed and restored. |
| [`appearance`](https://s7ui.nijland.cc/docs/appearance) | Switch between the 1-bit look and the colour look of a colour screen: gray bevelled title bars, close and zoom boxes, scroll bars and grow box, lavender text selection and a soft gray desktop. AppearanceProvider sets data-s7-appearance and remembers the choice; AppearanceToggle is a Black & White / Colors radio group. |
| [`dither-image`](https://s7ui.nijland.cc/docs/dither-image) | An &lt;img> that turns into a crisp 1-bit dither once it scrolls into view: worker-based (Blob worker + OffscreenCanvas, main-thread fallback), HiDPI-exact dots, theme ink and paper, cached results, an optional Color/1-bit toggle and a top-down scan reveal. |
| [`one-bit`](https://s7ui.nijland.cc/docs/one-bit) | Wraps any live content — video, an iframe, a whole form — and shows it in 1-bit (or a few gray levels) through an inline SVG filter: luma, a tiled 8×8 Bayer threshold and a discrete transfer. The content stays interactive. |
| [`system-error`](https://s7ui.nijland.cc/docs/system-error) | "Sorry, a system error occurred." as a React error boundary: bomb alert with ID = n (stable per error type), Restart and Resume, a details disclosure with the component stack, inline or covering the screen, reset keys and focus restore. |
| [`screensaver-panel`](https://s7ui.nijland.cc/docs/screensaver-panel) | A small control panel for the screensaver: a live preview in a little monitor, the modules as a radio group, a delay pop-up and a Test button. Reads and changes the ScreensaverProvider's settings, or works controlled on its own. |
| [`pixel-scale`](https://s7ui.nijland.cc/docs/pixel-scale) | An integer zoom container: renders children at a fixed logical size and scales them by the largest whole number that fits, snapped so scale × devicePixelRatio stays a whole number of device pixels, with image-rendering: pixelated. Falls back to a smooth fit when even 1× does not fit. |
| [`compact-bezel`](https://s7ui.nijland.cc/docs/compact-bezel) | An original one-piece beige (or platinum) computer to frame your page: brow vents, a deep screen well, a groove across the chin with a badge plate for your own logo, a power light and a floppy slot, on a plinth. The screen shows live, interactive children at a crisp integer scale, with optional scanlines, vignette, glow, subtle curvature and flicker, and power-on/off animations. |

### Blocks

| Item | What it is |
| --- | --- |
| [`file-window`](https://s7ui.nijland.cc/docs/file-window) | A Window with a file-window header in the Finder style (items on the left, details on the right) around an icon view or list view, with a single scroll area. Pass resizable for a window you can grow. |
| [`desktop`](https://s7ui.nijland.cc/docs/desktop) | Patterned desktop with a window manager, an icon column top-right, the Trash bottom-right, rounded screen corners and a dotted selection rectangle. Stacks windows-first on small screens. |
| [`desktop-patterns`](https://s7ui.nijland.cc/docs/desktop-patterns) | Control panel to pick a desktop pattern: magnified tile, preview with arrows, a radio group for the keyboard and "Set Desktop Pattern". Optionally saved in localStorage. |
| [`data-table`](https://s7ui.nijland.cc/docs/data-table) | A data table on TanStack Table v9 in the style of a Finder list: click column titles to sort, a filter field, a Columns menu to show and hide columns, check-box row selection with Shift ranges, and a footer reading "12 items · page 1 of 3" with Previous and Next push buttons. |
| [`card-stack`](https://s7ui.nijland.cc/docs/card-stack) | A stack of cards for case studies and portfolios, in the spirit of late-'80s card-and-background stacks: one card at a time in a shared background with a "3 / 12" counter, card buttons, an arrow palette, #card-id deep links and visual effects (stepped dither dissolve, wipes, iris, barn door) via the View Transitions API. |
| [`screensaver`](https://s7ui.nijland.cc/docs/screensaver) | A page screensaver with three original 1-bit modules: Floppy Flock (3.5" disks flocking with flapping shutters), Night Shift (drifting coffee mugs whose steam spells a word) and Cable Garden (cables and plugs growing like vines). Lazy-loaded modules, crisp integer-scaled canvas, hot corners, and a provider with start/stop for Test buttons. |

### Hooks and helpers

| Item | What it is |
| --- | --- |
| [`window-manager`](https://s7ui.nijland.cc/docs/window-manager) | Front window, stacking order, drag offsets, resize, WindowShade and zoom state for a desktop of windows. |
| [`menu-styles`](https://s7ui.nijland.cc/docs/menu-styles) | Shared class strings for menus: frame, items, labels, separators and shortcuts. |
| [`file-view-lib`](https://s7ui.nijland.cc/docs/file-view-lib) | Shared link type and type-ahead for the icon and list views. |
| [`sound`](https://s7ui.nijland.cc/docs/sound) | An opt-in WebAudio synth for original alert sounds (no samples): Chirp, Clonk, Ping, Wood, Zap and Drip, a volume from 0 to 7, and useBeep() for a beep(voice?) that also fires a "s7ui:beep" window event, so an alert is never sound-only. Off by default. |
| [`cursors`](https://s7ui.nijland.cc/docs/cursors) | Original 1-bit mouse pointers with white outlines and hotspots: arrow, I-beam, crosshair, open and closed hand, and an 8-frame pocket-watch busy cursor. cursorCss(name) gives a ready CSS cursor value with a built-in fallback; useBusyCursor(active) animates the watch on the page or one element, sets aria-busy and stands still under reduced motion. &lt;Cursor> previews a pointer. |
| [`use-media-query`](https://s7ui.nijland.cc/docs/use-media-query) | useMediaQuery(query) and useReducedMotion() on useSyncExternalStore (false on the server and during hydration, so no mismatch), plus prefersReducedMotion() for one-off checks in handlers and plain modules. |
| [`keyboard-utils`](https://s7ui.nijland.cc/docs/keyboard-utils) | isEditableTarget(target, { widgets }) and isInsideOrBehindModal(target) for page-wide shortcuts: skips fields, contenteditable, ARIA text boxes and (optionally) widgets that use arrow keys, and stays quiet while a modal layer is open. rememberOpener/returnToOpener put focus back where it was when a modal opened without a Trigger. |
| [`stored-value`](https://s7ui.nijland.cc/docs/stored-value) | A tiny localStorage store for remembered settings: createStoredValue({ key, parse, serialize }) for useSyncExternalStore, synced across providers, bundles and tabs, with an in-memory fallback when storage is blocked. Keys follow s7ui:&lt;name>. |
| [`use-press-repeat`](https://s7ui.nijland.cc/docs/use-press-repeat) | Press-and-hold auto-repeat for scroll arrows and steppers: start(action) runs the action at once, again after a short delay and then on a steady beat until stop() or unmount; return false from the action to stop at the end of the range. |
| [`dither`](https://s7ui.nijland.cc/docs/dither) | Pure 1-bit dithering kernels with no DOM: Atkinson, Floyd–Steinberg, Bayer 4×4 and 8×8, and plain threshold. Rec. 601 luma with contrast, gamma and serpentine scanning; row-by-row so large images can be spread over idle time. |
| [`use-throw-to-boundary`](https://s7ui.nijland.cc/docs/use-throw-to-boundary) | Hands errors from event handlers, effects, timers and promises to the nearest error boundary by re-throwing them on the next render. Returns a stable function. |
| [`zoom-rects`](https://s7ui.nijland.cc/docs/zoom-rects) | The window-open animation: about twelve 1px outlines step from an icon to a window in ~180 ms, bunched near the source, XOR-drawn with mix-blend-mode: difference over any pattern. Promise-based, SSR-safe, instant under reduced motion; zoomRectsAnimate plugs into the window manager. |
| [`use-idle`](https://s7ui.nijland.cc/docs/use-idle) | Tells you when the user has been idle for a given time. Passive pointer, key, wheel and touch listeners only write a timestamp and one timer re-checks, so moving the mouse never churns timers. Never goes idle in a hidden tab; a canIdle veto, reset() and activate(). |
<!-- prettier-ignore-end -->
<!-- components:end -->

## Theming

The theme item installs:

- **Tokens** — `ink`, `paper`, three grays, the 16-colour system palette (`sys-yellow` … `sys-tan`), Finder label colours (`label-hot`, `label-cool`, …) and `highlight`.
- **Utilities** — `s7-frame`, `s7-modal-frame`, `s7-stripes`, `s7-checker`, `s7-desktop`, `s7-dotted`, `pixelated`, and the type utilities `font-chrome`, `font-text`, `type-chrome`, `type-chrome-2x`, `type-ui`.
- **Desktop patterns** — set `--s7-desktop-pattern` to one of `--s7-pattern-gray`, `-light`, `-dark`, `-dots`, `-diagonal`, `-weave`, `-bricks`.

### Density

Menus, list rows and controls use their classic sizes on a mouse and grow on touch screens. The classic sizes (18px rows and menu items, 20px controls) do **not** meet WCAG 2.2 success criterion 2.5.8 (Target Size (Minimum), AA). Opt into 24px targets everywhere, which meets 2.5.8, with one attribute:

```html
<html data-s7-density="comfortable"></html>
```

| Token                   | Default | Comfortable | Touch |
| ----------------------- | ------- | ----------- | ----- |
| `--s7-menubar-height`   | 20px    | 24px        | 44px  |
| `--s7-menu-item-height` | 18px    | 24px        | 32px  |
| `--s7-row-height`       | 18px    | 24px        | 32px  |
| `--s7-control-height`   | 20px    | 24px        | 32px  |

s7ui is always light: the classic desktop had no dark mode, and the theme maps `.dark` to the same tokens.

## Fonts

`@s7ui/fonts` installs two original bitmap faces, released under the SIL Open Font License:

- **s7 Chrome** — bold, for titles, menus, buttons and alerts.
- **s7 Text** — regular, for lists, headers and small UI text.

Both are drawn on a 12px grid: use them at 12, 24, 36 or 48px so every pixel lands on a whole CSS pixel. The glyphs live as plain text in [`fonts/src`](fonts/src) and build with `pnpm fonts:build`.

## Accessibility

- Keyboard support follows the WAI-ARIA Authoring Practices: menus, list and icon views with type-ahead, Finder tables with sortable columns, a puzzle with a roving tab stop.
- Selection and highlight states set `data-highlighted`, `aria-selected`, `aria-current` or `aria-pressed`, so they stay visible in Windows High Contrast.
- Animations (startup screen, zoom rectangles, screensaver, card transitions, barber-pole progress) are off under `prefers-reduced-motion`.
- Dragging always has an alternative: windows move with Alt+Arrow keys on the title, and the window manager's `tidy()` puts every window back.

## Development

```bash
pnpm install
pnpm dev               # docs and demos
pnpm registry:build    # registry.json + public/r
pnpm lint && pnpm typecheck && pnpm build
```

Read [CONVENTIONS.md](CONVENTIONS.md) and [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## Credits

s7ui stands on the shoulders of [ui95](https://github.com/Roho7/ui95), [system.css](https://github.com/sakofchit/system.css), [98.css](https://github.com/jdan/98.css) and [Classicy](https://github.com/robbiebyrd/classicy). See [NOTICE](NOTICE) for what was learned from each.

Apple, Mac, Macintosh, System 7, Finder and other Apple product names are trademarks of Apple Inc. s7ui is an independent project, not affiliated with or endorsed by Apple, and contains no Apple artwork, fonts or sounds.

## License

[MIT](LICENSE) © 2026 Niek Nijland. The bitmap fonts are licensed under the [SIL Open Font License 1.1](fonts/OFL.txt).
