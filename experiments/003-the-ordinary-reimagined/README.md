# The Ordinary, Reimagined

**Experiment 003 — AUREN Table Lamp**

## Concept

A complete narrative website experience that explores the relationship between conventional product presentation and creative expression.

**Central idea:** What if we presented a product the way everybody expects, only to transform that presentation into something much more imaginative?

The experience begins by introducing AUREN (a contemporary table lamp brand) through familiar website conventions. After establishing this credible commercial presentation, the visitor's interaction progressively introduces spatial disturbances into the composition. The accumulated instability eventually causes the conventional website to give way, revealing a radically different interpretation of the same product—where light itself becomes the central visual and spatial language.

## The Product

**Brand:** AUREN  
**Product:** Auren Table Lamp  
**Positioning:** Thoughtful lighting for everyday spaces

Auren is an ordinary, everyday table lamp designed for bedside tables, living spaces, and reading corners. The product is intentionally familiar—it doesn't need extraordinary technology or unusual functionality to deserve an extraordinary website.

## Narrative Structure

### Act 01 — Prologue
Familiar website elements (brand, headline, product image, copy, button) appear progressively to tell a story about conventional product presentation.

### Act 02 — Reset  
Everything disappears. Complete blank state.

### Act 03 — The Question
"What if there was another way?"

### Act 04 — Conventional Website
A polished, credible AUREN product website constructs itself. One navbar, one hero, familiar commercial layout.

### Act 05 — Stillness
The conventional website settles. The visitor has time to examine and understand it.

### Act 06 — Progressive Distortion
Ordinary pointer movement introduces persistent spatial disturbances that accumulate.

### Act 07 — Accumulation
Distortion intensifies. The website's visual reality becomes increasingly unstable.

### Act 08 — Breaking Point
The accumulated instability reaches critical threshold. The conventional presentation gives way.

### Act 09 — Revelation
The extraordinary presentation emerges. Same lamp, different approach: **Light as Space**.

### Act 10 — Final State
The final AUREN website resolves. The environment is organized around the lamp's light and the atmosphere it creates.

## Two Interpretations

**Conventional:** Presents the lamp as an object  
- Familiar commercial product hero layout
- Warm, editorial color palette (#F1EDE5, #29231F, #796F65)
- Asymmetric grid composition
- Product-focused imagery

**Extraordinary:** Presents light as an experience  
- Dark architectural environment (#171310, #30231B)
- Warm illumination (#E7B775, #F2E5D2)
- Full-viewport spatial composition
- Light and shadow define the space

## Interaction Model

**Primary input:** Mouse/pointer movement

The visitor's ordinary movements introduce localized disturbances into a persistent spatial field. As interaction continues, disturbances accumulate and propagate. The website remembers the visitor's movement—previous distortions do not disappear. Eventually, accumulated instability reaches a critical threshold that triggers the transformation.

**Key principle:** The visitor doesn't control an animation. They disturb the visual reality of the website.

## Artistic Direction

**Cinematic storytelling** (Ubisoft / Assassin's Creed inspiration):
- Deliberate framing and composition
- Controlled entrances and exits
- Cut-ins and cut-outs with purpose
- Cinematic pacing and anticipation

**Reality distortion** (Remedy Entertainment inspiration):
- Spatial deformation and displacement
- Unstable geometry
- Temporal irregularities
- Structural breakdown affecting underlying composition

## Technical Architecture

- **State management:** Zustand for experience state machine
- **Animation:** GSAP for timeline orchestration and choreography
- **Rendering:** DOM/CSS/Canvas (no 3D/ThreeJS per requirements)
- **Typography:** Instrument Serif (display), Manrope (interface)
- **Interaction:** Pointer tracking with accumulation system
- **Accessibility:** Keyboard skip control, reduced-motion support

## Typography

- **Instrument Serif:** Display headlines, editorial moments
- **Manrope:** Navigation, body text, interface elements

## Color Palette

**Conventional (Warm Editorial):**
- Background: #F1EDE5 (Warm ivory)
- Text: #29231F (Deep espresso)
- Secondary: #796F65 (Warm grey)
- Accent: #A48A6C (Muted bronze)

**Extraordinary (Dark Architecture):**
- Environment: #171310 (Deep umber)
- Surfaces: #30231B (Dark brown)
- Light: #E7B775 (Warm amber)
- Illuminated: #F2E5D2 (Warm ivory)

## Credits

**Creative Direction:** Based on five-stage approved specification documents  
**Implementation:** Complete DOM-based experience without 3D dependency  
**Brand:** AUREN (conceptual lighting brand for this experiment)

## Development

```bash
# Run local dev server
npm run dev

# Navigate to
http://localhost:5173/experiments/003-the-ordinary-reimagined/

# Build
npm run build

# Type check
npm run typecheck
```

## Notes

This experiment demonstrates that an ordinary product doesn't need extraordinary technology to deserve an extraordinary presentation. The value comes from reimagining how we communicate what a familiar object does—in this case, how a simple table lamp transforms the atmosphere and experience of everyday spaces through its light.

**The conventional presentation makes you look at Auren. The extraordinary presentation makes you experience Auren's light.**
