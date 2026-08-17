# Classroom Board

A live display for the classroom TV/projector: instructions, behaviour expectations,
a mic-driven 5-star volume monitor, and an early-finishers panel — all as
draggable, resizable widgets you add from a dock at the bottom.

## Running it locally

```
npm install
npm run dev
```

Then open http://localhost:3000

## Deploying (same flow as Teachy Pet)

1. Push this folder to a new GitHub repo (or open it in github.dev and commit).
2. Import the repo in Vercel — it's a standard Next.js app, no config needed.
3. Done — you'll get a URL like `classroom-board.vercel.app`.

## How it works

- **Dock (bottom bar):** tap a widget's icon to add it to the screen, tap again
  (or the × on the widget) to remove it.
- **Widgets** are draggable by their coloured header and resizable from the
  corners/edges.
- **Presets:** each widget has a bookmark icon in its header — save the
  current content as a named preset (e.g. "Silent Reading," "Maths Rotation"),
  and reload it any time from the same menu.
- **Volume monitor:** click "Start listening" to grant mic access. If the
  room stays loud past the sensitivity threshold for ~1.5s, a star is lost,
  then there's a short cooldown before another can be lost. Reset brings it
  back to 5. The sensitivity slider (gear icon) controls how easily a star drops.
- **Full screen button** in the dock — good for leaving the board up on the
  classroom screen without browser chrome.
- Everything (widget layout, content, presets) is saved to the browser's
  `localStorage`, so it's remembered next time you open the board on that device.
  There's no login and nothing is sent to a server.

## Adding more widgets later

Widget types are defined in `src/lib/widgetRegistry.ts` — each entry needs an
icon, an accent colour, a default size, and a default-data factory. Drop a new
entry in there and a matching component in `src/components/widgets/`, then
wire it into the switch in `src/app/page.tsx`. Things like a timer, group-maker,
or traffic light widget can be added the same way without touching the dock,
presets, drag/resize, or layout persistence — that's all handled generically.
