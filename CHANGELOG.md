# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [0.4.1] - 2026-12-09

### Changed

- `table`: the first row of a body keeps 4px clear of the header line, and the first and last columns have no outer padding, so a table in a padded container lines up with the text around it. A cell whose text wraps takes `py-1` (documented in the file).
- `button`: the default button has a 4px margin, the room its ring takes outside the frame, so the ring no longer sticks out past edges it should line up with.

## [0.4.0] - 2026-12-04

### Added

- `pixel-icons`: 208 new icons, 259 in all, for a whole site or app: arrows and navigation (chevrons in four directions, double chevrons, diagonal arrows, external link, expand and collapse, full screen, drag handles, log in and out), actions (zoom, sort, more, share, pin, sliders, clipboard, power), status (circled check, X, plus, minus and alert, ban, loader, hourglass, flag, thumbs, faces), files and folders, mail and chat, people and security, media controls, commerce, charts, time and places, devices and connectivity, text editing, layout and everyday objects and weather. 10px tall (8px status marks), no brand logos.
- Icons are named like lucide-react where Lucide has them (`SearchIcon`, `ChevronDownIcon`, `CircleCheckIcon`), and older s7ui names get their Lucide name as an alias (`TrashIcon` is also `Trash2Icon`, `CloseIcon` is also `XIcon`, `HomeIcon` is also `HouseIcon`), so most lucide-react imports swap one for one.
- Every icon has a `displayName` (`TrashIcon`, …) for React DevTools and error messages.
- The docs gallery groups the icons, finds them by s7ui or Lucide name, shows each at 1× and 4×, copies the import name and lists the Lucide names it covers.

### Changed

- `SendIcon` is one consistent outline; the top half was filled and the bottom half outlined.
- `RefreshIcon` and `EuroIcon` are 10px tall (were 9px), like every inline icon.
- `ChevronLeftIcon` and `ChevronRightIcon` sit in a 6×10 box (was 6×8); the drawing is unchanged.
- Each icon is created in a pure call and the file has only named exports, so a bundler keeps just the icons you import.

### Removed

- `pixel-icons` no longer exports the `icons` map, the `IconName` type or the `even` helper: the map pulled every icon into the bundle. Import icons by name; the docs gallery keeps its own list.

## [0.3.0] - 2026-12-04

### Added

- `pixel-icons`: 51 small 1-bit icons for buttons, menus and badges (`TrashIcon`, `CopyIcon`, `SearchIcon`, `SettingsIcon`, `WarningIcon`, `SaveIcon`, `ArrowLeftIcon`…), drawn 10px tall for a button label and 8px tall for a badge, each padded to an even box so it centres on whole pixels. `icons` maps every name to its component.

### Fixed

- Placeholders in `Input`, `Textarea`, `Select`, `Combobox`, `DatePicker` and `Command` use `#767676` (4.5:1 on white) instead of `gray-dark` (`#404040`), so an empty field no longer looks filled while the hint stays readable.

## [0.2.0] - 2026-12-02

### Added

- `Window` and `FileWindow` can be resized: `resizable` turns the grow box into a control. Drag it and a dotted outline follows the pointer (the window takes the size on release; Esc cancels), or focus it and use the arrow keys (8px, Shift 32px, Home/End for the smallest and largest size). New props `minWidth`, `minHeight`, `maxWidth`, `maxHeight`, `size`, `onResize`, `persist` (localStorage, `s7ui:window:<key>`) and `labels.resize` / `labels.resized`. The size is kept by the window manager (`setSize`), is ignored while zoomed, keeps the width under WindowShade, and is reset by Clean Up (`tidy`) for the session (a persisted size returns on reload); the first press on an inactive window only activates it.
- `ListView` and the list view of `FileWindow`: `resizableColumns` adds draggable, keyboard-operable dividers between the column titles (`columnWidths`, `defaultColumnWidths`, `onColumnWidthsChange`, `minColumnWidth`, `maxColumnWidth`, `resizeColumnLabel`). Enter or double-click resets the widths; ending a drag never sorts.
- `ScrollArea` accepts `growBoxProps` to make its grow box a real control.

## [0.1.4] - 2026-12-02

### Fixed

- `ScreensaverCanvas` and `ScreensaverProvider` no longer restart the module on every parent render when `module` is an inline `{ title, load }` object; the module is identified by its title.

## [0.1.3] - 2026-12-02

### Fixed

- `DevicePicker` and `FindFile` pick their first type or scope when `types` or `scopes` arrive after mount.
- `DesktopPatterns` starts on the first listed pattern when `patterns` does not include `defaultValue`; its arrows carry the `previous` and `next` labels as titles.
- `ShutDown` brings the windows back when it is cancelled while still closing them.
- `ScreensaverProvider` follows `delay` and `module` when they change.
- `PopoverContent` with `titleBar` focuses the first control in the content on open instead of the close box.

## [0.1.2] - 2026-12-02

### Fixed

- `asChild` crashed ("failed to slot onto its children") on `PaginationLink`, `PaginationPrevious`, `PaginationNext`, `TabsTrigger`, `Toggle`, `DisclosureTrigger`, `AlertDialogAction` and `AlertDialogCancel`: the components added their own children next to the one you pass. They now render as your element, as in shadcn/ui.
- Charts: a chart no longer crashes when its data shrinks while a point is focused or hovered; a `ref` on `BarChart`, `LineChart` and `AreaChart` no longer stops the chart from drawing; `nameKey` on `ChartLegendContent` and `ChartTooltipContent` reads each row's own field (as in shadcn/ui's pie charts) instead of naming every row alike.
- `useCardStack` with `syncHash` no longer loops when `cards` is an inline array.
- A `Window` that was closed and reopened now draws itself inactive behind a modal again.
- `AlarmClock` stops ringing when a controlled `alarmOn` is switched off from outside.
- `Calculator`: pasting a number that shows in e-notation no longer lets the next key corrupt it.
- `cssToBits` reads the tiles made by `patternToCss` and the theme's patterns, as documented.

## [0.1.1] - 2026-12-02

### Fixed

- Installing into a Base UI project (`base-*` styles, the default for a new `shadcn init`) broke 14 components: the shadcn CLI rewrote their Radix `asChild` attributes into Base UI's `render` prop. Registry files now spread `asChild`, which the CLI leaves alone, and a lint rule keeps it that way. All 122 items now install, type-check and build in both `radix-nova` and `base-nova` projects.

## [0.1.0] - 2026-12-02

First public release: 122 registry items.

### Added

- Classic-desktop components in the style of Apple's System 7: windows with a window manager, menus, file browser views (icon and list), standard Open/Save dialogs, alerts, help balloons, desk accessories (calculator, alarm clock, keyboard viewer, clipboard book, puzzle, note pad) and control panels (general controls with an 8×8 pattern editor, sound with synthesized alert sounds, labels, device picker).
- Modern web components redrawn for the era with shadcn-compatible APIs: card, accordion, alert, avatar, badge, tabs, breadcrumb, pagination, navigation menu, sidebar, sheet, drawer, resizable, popover, hover card, switch, toggle, input group, OTP, field and form, command, combobox, calendar, date picker, table, data table, pixel charts, toasts, carousel and more.
- Two original bitmap fonts, s7 Chrome and s7 Text, drawn on a 12px grid and released under the SIL OFL 1.1, plus `pixel-snap` to keep bitmap text on whole device pixels.
- A colour appearance next to the default black-and-white one.
- Effects: 1-bit image dithering, a live 1-bit filter, zoom rectangles, a screensaver with three original modules, a compact-computer bezel, a shut-down sequence and original cursors.
- A React error boundary that shows a system error alert with a bomb.
- Density tokens (`data-s7-density="comfortable"`) for WCAG 2.5.8 target sizes, plus forced-colors and reduced-motion support throughout.

[Unreleased]: https://github.com/NiekNijland/s7ui/compare/v0.4.1...HEAD
[0.4.1]: https://github.com/NiekNijland/s7ui/releases/tag/v0.4.1
[0.4.0]: https://github.com/NiekNijland/s7ui/releases/tag/v0.4.0
[0.3.0]: https://github.com/NiekNijland/s7ui/releases/tag/v0.3.0
[0.2.0]: https://github.com/NiekNijland/s7ui/releases/tag/v0.2.0
[0.1.4]: https://github.com/NiekNijland/s7ui/releases/tag/v0.1.4
[0.1.3]: https://github.com/NiekNijland/s7ui/releases/tag/v0.1.3
[0.1.2]: https://github.com/NiekNijland/s7ui/releases/tag/v0.1.2
[0.1.1]: https://github.com/NiekNijland/s7ui/releases/tag/v0.1.1
[0.1.0]: https://github.com/NiekNijland/s7ui/releases/tag/v0.1.0
