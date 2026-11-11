# FLOODPLAIN — Interaction-first prototype

**State:** Draft prototype. **Date:** November 11, 2026. **Branch:** `feat/003-floodplain` (not merged). Chosen for prototyping after ONE GOOD RUN did not pass the interaction-quality review. Neither candidate is marked as published.

## The experience

A spring feeds a small sculpted landscape, but an old raised levee blocks the water. Three dry groves are visible on the far bank. The visitor can **carve soil or raise banks with a brush while water moves**. The fluid responds to the terrain continuously, collecting in depressions, moving downhill, and branching through new channels. Groves awaken in stages only when they receive enough simulated water.

The site has a tactile gallery/diorama direction rather than a science dashboard or scripted reveal.

## Controls

- **Drag on the land:** Sculpt with the active brush. Continuous stroke interpolation prevents gaps from fast pointer movement.
- **CARVE / RAISE:** Switch excavation or earth-building. Keyboard `D` or `E`.
- **Shift:** Invert the tool while held.
- **Brush:** Slider or scroll wheel over the landscape, or `[` / `]`.
- **Pause water / Resume water:** Inspect the land and continue sculpting.
- **Replay water:** Reset all water, wetness and grove growth, preserving the sculpted terrain.
- **Reset land / R:** Restore the original topography and spring.

## Architecture

- `simulation.ts`: renderer-independent terrain and inertial-pipe hydraulic grid. Each cell stores bed elevation, water depth, moisture and horizontal/vertical flows. Water transfer follows the free-surface pressure gradient; outgoing transfers are limited to the exact volume available. This prevents negative depth, including when the visitor reshapes the banks rapidly. Small eastern spillways drain accumulated flow. All groves evaluate local water volume rather than a predefined progress script.
- `render.ts`: high-resolution soft topographic shading, contour lines, water transparency, local-current streaks, spring and organic grove growth. Reading the engine state only; no scripted hydrology.
- `App.tsx`: DOM-based prototype shell, pointer interaction, touch support, fixed-step simulation loop, tool switching, and accessible HTML controls. A DOM/Canvas stage is intentional: it makes interaction testing fast and keeps the physical logic isolated for a possible future R3F rendering pass. No dependencies were added.

## Engineering quality bar

1. **Immediate control:** drag should visibly excavate/raise terrain under the cursor.
2. **Meaningful control:** excavation during ongoing flow changes paths; land can be blocked, branched and redirected.
3. **Replay:** all three groves can be reached; each reacts to actual local water without a timer or scripted sequence; replay keeps the player's land edits.
4. **Conservation:** absent the spring and spillways, water mass must remain constant to floating-point tolerance; no negative depths or NaN values, even with aggressive editing.
5. **Integrity:** no console errors, pointer stuck states or unresponsive controls in target desktop viewport. Test in browser before publication.

## Known prototype constraints

This is a stylized **height-field 2D flow solver**, not a Navier–Stokes or SPH liquid simulation. It produces credible downhill movement, pooling and route changes, but cannot reproduce turbulent free-surface splashes or accurate water erosion. The top-down shaded canvas also deliberately lacks a full 3D camera. These are acceptable while we evaluate whether sculpting and water redirection are genuinely interesting; do not prematurely claim a finished piece.
