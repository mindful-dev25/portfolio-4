# Plan: "From zero"

The site opens on an empty lot. One continuous camera move travels through four
companies while the light runs through a full day, and it ends on another empty
lot at sunrise.

| Stop | Scene | What scrolling does |
|---|---|---|
| Hero | Empty lot, late afternoon | The first blocks land |
| Surefront | Studio table of line sheets, golden hour | Three agents pick, write and check until a sheet is finished |
| Acceliot | Warehouse aisle, dusk | A scan pulse lights RFID tags, drops offline, then syncs |
| Selfbook | Hotel street, night | 15 hotels light up one by one |
| Atomic Jolt | Campus, before dawn | Six buildings rise from one shared set of blocks |
| Skills | City of six labeled towers, first light | Each tower lights in turn and shows one real result |
| Contact | Empty lot, sunrise | The camera settles |

## Approach

- React 19, TypeScript, Vite, Three.js through React Three Fiber, GSAP ScrollTrigger.
- One pool of blocks rearranges into every scene. No downloaded 3D models.
- All copy is real HTML, prerendered, and readable before the 3D loads.
- Resume facts live in one typed file.
- Still images replace the 3D for reduced motion or missing WebGL.
- Targets: 60 fps on a typical laptop, 30 on a mid-range phone, WCAG AA.

## Phases

1. Full site without 3D
2. Camera path and hero scene
3. Four company scenes
4. Polish, phone version and fallbacks
5. Checks and launch preparation
