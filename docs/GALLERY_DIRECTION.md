# Creative Lab — Gallery Exhibition Direction

## The idea

**Independent digital studies, made to be explored.**

Creative Lab is an evolving exhibition of independent digital studies built around ideas about how digital things move, respond, or feel. Each work gives the visitor something meaningful to discover or influence.

It is not a conventional developer portfolio, technology showcase, or feed of project thumbnails. It is a curated encounter with interactive works. The gallery provides a coherent entrance, rhythm and ending; the experiments remain autonomous artworks with their own art direction, interaction model and atmosphere.

The unifying idea is not a shared visual style. It is a shared creative attitude: curiosity, intentional interaction, and care for the feeling of using something.

## What the existing work tells us

This direction grows out of the published collection:

- **001 — By Firelight:** Attention becomes discovery. A visitor carries a match across a layered paper theatre, finding flowers, a traveler and a pavilion through light. The experience is atmospheric, patient and rewarding.
- **002 — Aftertype:** Words become material. A visitor types, pushes, drags, gathers, swirls and flicks particles; the typography then reforms. The experience is tactile, expressive and playful.
- **003 — The Ordinary, Reimagined:** Contrast & perception. The same everyday object is reframed from a generic commercial formula into *Light as Space*, moving from daylight gallery paper through a viscous umber pour into nocturnal architectural warmth.

The works look different, but all three turn passive viewing into participation. The exhibition should make that relationship legible without making the works look alike.

## Visitor narrative

The current collection has five emotional beats:

1. **Curiosity — Arrival.** Introduce the collection and invite exploration without explaining every experiment in advance.
2. **Discovery — By Firelight.** Begin with an atmospheric, slower encounter that rewards attention.
3. **Play — Aftertype.** Change the energy, moving from observing and searching to directly shaping what is on screen.
4. **Perception — The Ordinary, Reimagined.** Shift into contrast and restraint: watch a familiar formula dissolve so the product's own character can shape its presentation.
5. **Continuation — Departure.** Let the experience settle. Communicate that the collection is ongoing and give visitors a natural way to follow new work.

This sequence creates a beginning, a change of energy and a closing note. Future experiments can extend the journey; they do not have to follow the same emotional pattern or visual treatment.

## Exhibition format

The desktop experience is one continuous horizontal exhibition—not a conventional vertical portfolio and not a carousel.

### 01 — Arrival

**Purpose:** Establish identity and create anticipation.

**Proposed copy**
- Eyebrow: CREATIVE LAB / AN ONGOING COLLECTION
- Headline: Digital things, made to be explored.
- Supporting line: Independent studies in motion, material and interaction. Each begins with an idea worth experiencing.
- Directional cue: Scroll to explore

The opening should feel like entering an exhibition: a composed frame, confident typography, an evocative visual element and enough negative space to breathe. It should not become a splash screen or a long manifesto.

### 02 — By Firelight

**Purpose:** Let visitors understand the premise at a glance, then choose to enter the artwork.

**Visitor-facing line:** A small theatre. Three matches. A world revealed by the light you carry.

Use the actual cover as a large artwork, not a thumbnail inside a generic card. Pair it with the title, a concise description and two actions:

- **Live Experience** — opens the published experiment.
- **Source Code** — opens its source directory in GitHub.

The composition may echo the piece's quiet, warm atmosphere, but it must not recreate the artwork or borrow its exact visual language for the entire gallery.

### 03 — Aftertype

**Purpose:** Shift the exhibition from quiet discovery to direct, tactile play.

**Visitor-facing line:** Words become a material you can push, pull, gather and set free.

Give the cover its own composition and scale. The artwork should feel more immediate and kinetic than By Firelight. Keep the same two actions: **Live Experience** and **Source Code**.

Consistency belongs in information hierarchy and action placement—not in forcing both experiments into identical image crops, backgrounds or card layouts.

### 04 — Departure

**Purpose:** Close the visit without making the collection feel finished.

**Proposed copy**
- Headline: The collection is still taking shape.
- Supporting line: New studies arrive as they are made. Follow along to see what comes next.

Offer links to the creator's active public channels and a restrained way to return to the beginning. Do not invent a contact route until a deliberate contact destination is chosen.

Arrival, experiment scenes and departure are parts of the gallery, not experiments themselves; they must not inflate the published experiment count.

## Visual language

**Direction:** A contemporary editorial exhibition—quiet, tactile and precise. Think of the restraint of a printed exhibition catalogue translated into a digital space, not a futuristic interface.

### Gallery shell

- Start from a warm paper or chalk ground, dark ink typography, quiet graphite secondary text and fine rules.
- Use generous negative space, strong alignment and confident type scale.
- Use a restrained editorial display face and a compact mono treatment for indices or small metadata. Choose exact fonts during visual prototyping.
- Let each experiment supply its own colour. Do not impose a gallery-wide accent colour just to decorate the interface.
- Prefer large, purposeful image compositions and asymmetry over grids of identical rounded cards.
- Keep interface chrome minimal: no conventional navigation bar, category filters, technology badges or unnecessary panels.

### Experiment individuality

- By Firelight may retain its warm, atmospheric character.
- Aftertype may retain its charcoal, typographic and kinetic character.
- Future experiments may be bright, quiet, dense, minimal or materially different. The gallery provides the frame, not a house style.

### Avoid

- Sci-fi, cyberpunk, neon, glassmorphism, glowing borders and generic creative-technology visuals.
- Generic 3D objects added only to prove technical ability.
- Repeating the same card composition for every work.
- Decorative parallax, cursor followers or transitions that compete with the artwork.
- Autoplaying live experiments or heavy WebGL scenes inside the gallery.

## Motion and interaction principles

The horizontal movement should feel like travelling through a physical exhibition, not operating a slider.

- On desktop, natural vertical scrolling drives the horizontal track through a pinned exhibition stage. GSAP ScrollTrigger is an appropriate implementation option.
- Give each scene enough scroll distance to enter, settle and be appreciated. Do not rush through every panel at a constant aggressive speed.
- Use controlled image reveals, restrained text choreography and meaningful shifts in composition. Transitions should support each artwork's character rather than repeat one flashy effect.
- Keep the visitor in control: no wheel-event hijacking, forced auto-advance or hidden scroll traps.
- Include a quiet progress line or index that communicates where the visitor is in the collection. Its total must be derived from the actual sequence, never a fabricated 02 / 20 target.
- Keep Live Experience and Source Code actions visible and operable; do not make visitors discover essential navigation through hover alone.

**Pacing reference:** Scene entrances can be explored around 600–1000 ms for primary reveals, with longer holds determined by the amount of artwork and copy on screen. This is a starting point for testing, not a fixed animation specification.

## Responsive and accessible behaviour

- **Desktop:** pinned horizontal journey driven by native vertical scroll.
- **Touch devices:** native horizontal swipe or scroll-snap through the scenes. Do not capture vertical gestures or require a precision trackpad.
- **Keyboard:** native links and buttons, visible focus and predictable tab behaviour. Any arrow-key navigation must not interfere with normal browser or assistive-technology behaviour.
- **Reduced motion:** remove pinned cinematic reveals and use immediate or minimal transitions while preserving the same content and navigation.
- **Performance:** optimize cover images and load them as needed. Keep WebGL canvases, live experiment bundles and videos out of the gallery shell unless a future decision is supported by measured benefit.
- **Fallback:** if horizontal choreography fails or is unavailable, content remains readable and every experiment link still works.

## Content and technical boundaries

- The experiment metadata files remain the source of truth for experiment identity and publication status. Production shows published experiments only.
- The exhibition sequence is composed from published experiment metadata; arrival and departure are fixed parts of the gallery shell.
- Each experiment scene needs a title, visitor-facing description, cover, live URL and source URL. Existing metadata supplies most of this; add an explicit sourceUrl field where needed rather than hardcoding repository paths into the UI.
- The gallery may have its own layout, palette, typography and motion system. Those choices stay inside the gallery app and gallery-specific styles.
- Do not import experiment components, canvases or experiment CSS into the gallery. Do not create a shared house style that experiments must inherit.
- Keep independent Vite entry points and direct experiment URLs intact.
- No CMS, database, analytics, autoplay video pipeline or broad shared component system is justified by this redesign.

## Quality bar

The redesign is successful when:

- A first-time visitor understands what Creative Lab is within a few seconds.
- The exhibition feels authored, not like a list of portfolio cards.
- Artwork is visually dominant and every experiment has a distinct presentation.
- Every published experiment has a working Live Experience link and Source Code link.
- Horizontal movement feels deliberate but never obstructs navigation.
- Touch, keyboard, reduced-motion and lower-power behaviour remain usable.
- Adding a new published experiment updates the exhibition from metadata without restructuring the gallery.
- The experiments themselves remain independent and visually untouched.

## Implementation sequence

1. **Content and visitor flow:** finalize arrival, exhibit descriptions and departure copy.
2. **Static exhibition composition:** build all scenes and responsive layouts without scroll choreography.
3. **Horizontal movement:** add desktop pinning and horizontal translation; preserve native touch navigation.
4. **Motion refinement:** tune reveals, holds, pacing, progress feedback and transitions.
5. **Verification:** test direct experiment links, desktop trackpad and wheel, touch, keyboard, reduced motion, low-power fallback, build and production output.

## Source work

- [Creative Lab repository](https://github.com/byishimwe/creative-lab)
- [Current gallery implementation](https://github.com/byishimwe/creative-lab/blob/main/src/gallery/App.tsx)
- [Architecture decisions](https://github.com/byishimwe/creative-lab/blob/main/docs/ARCHITECTURE.md)
- [By Firelight — live](https://creative-lab-byishimwe.vercel.app/experiments/001-by-firelight/)
- [Aftertype — live](https://creative-lab-byishimwe.vercel.app/experiments/002-aftertype/)
- [The Ordinary, Reimagined — live](https://creative-lab-byishimwe.vercel.app/experiments/003-the-ordinary-reimagined/)
- [By Firelight — source](https://github.com/byishimwe/creative-lab/tree/main/experiments/001-by-firelight)
- [Aftertype — source](https://github.com/byishimwe/creative-lab/tree/main/experiments/002-aftertype)
- [The Ordinary, Reimagined — source](https://github.com/byishimwe/creative-lab/tree/main/experiments/003-the-ordinary-reimagined)

This document defines the creative direction for the gallery redesign. It does not authorize changing the experiments' concepts, assets, visual systems or interaction behaviour.
