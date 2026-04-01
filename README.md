# Meal Planner v2 (Repurpose Edition)

A fully editable meal planner built with plain HTML, CSS, and JavaScript.

## What this app does

- Inline editing for planner text and labels
- Drag-and-drop between planner sections
- Week A / Week B planning tabs
- Calendar date sync for week cards
- Exact manual week start dates (future planning supported)
- Meal metadata (time, calories, protein, cost)
- Locked meal order per day (breakfast -> lunch -> dinner)
- Extra slots supported between lunch and dinner (custom/snack/tea)
- Auto grocery list generation
- Pantry-aware grocery reduction
- Budget and nutrition insights
- Meal library and quick suggestions
- Leftover automation
- Snapshots, undo/redo, export/import
- Print mode and guide page

## Project files

- meal_planner_v2_repurposed.html: main app UI
- meal_planner_v2_repurposed.css: full styling
- meal_planner_v2_repurposed.js: planner logic and state
- meal_planner_guide.html: visual walkthrough page
- README.md: project overview
- GUIDE.md: detailed usage guide

## How to run

1. Open the project folder in VS Code.
2. Start a local static server (for example Live Server extension).
3. Open meal_planner_v2_repurposed.html in browser.

The app stores data in browser localStorage, so your plan persists on refresh.

## Main controls

Toolbar actions include:

- add meal slot
- add grocery chip
- duplicate selected
- delete selected
- save
- export json
- import json
- reset
- edit meal meta
- add selected to library
- apply leftovers
- repeat week A to B
- save snapshot
- print

Main planner layout behavior:

- Main weekly plan appears directly below controls
- Pro analytics/intelligence cards appear below the main plan
- Meal library card is expanded and full-width

## Keyboard shortcuts

- Ctrl+S: save
- Ctrl+Z: undo
- Ctrl+Shift+Z / Ctrl+Y: redo
- Ctrl+D: duplicate selected block
- Delete: delete selected block

## Calendar sync

Use the Calendar Sync card in the info panel:

- Set Week A and Week B start dates manually
- Or use quick sync buttons for current and next week
- Day cards display real dates and highlight today when mapped
- Chosen date is respected exactly (not auto-snapped to Sunday)

## Meal slot ordering rules

- Within each day, slots are auto-ordered as breakfast, lunch, dinner
- Dragging to a wrong order auto-corrects after drop
- Additional custom slots are allowed and stay between lunch and dinner
- This keeps structure consistent while still allowing flexibility

## Backup and migration

- Use Export JSON to back up complete planner state
- Use Import JSON to restore state
- Use snapshots before big edits

## Notes

- The planner is client-side only (no backend)
- Cloud sync is not enabled by default
- For best behavior after code updates, do a hard refresh (Ctrl+F5)
