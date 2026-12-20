# Interactive portfolio filmstrip — implementation prompt

Build a working, responsive, full-viewport portfolio gallery matching the supplied horizontal-scroll-w-expand.mp4. Deliver runnable source, sample project data, asset replacement instructions and a short interaction test. Use React with the required stack below and preserve existing project conventions where compatible. Make this a live interaction driven by input. Never play the reference as the UI or hardcode a timed demo. When the clip is available, compare stills at the timestamps below. The geometry and visual targets describe the recording. The equations and input bindings are proposed ways to reproduce it because the recording contains no pointer coordinates or event stream.

## Required implementation stack

- **shadcn/ui** must provide the actual [Carousel](https://ui.shadcn.com/docs/components/carousel) base. Compose Carousel, CarouselContent and one CarouselItem per project. Keep a focusable project control and accessible image in each item. Use shadcn Button styling for About and Explore links. Omit visible previous/next arrows. Override default slide widths, padding and track margins to match the measurements below.
- **Embla Carousel** inside shadcn owns horizontal travel and drag momentum. Use one instance with centred alignment, finite ends, free dragging and space for the first and last slides to reach centre. Connect wheel input to that same track. Read continuous displacement for rendering and velocity. Keep the clicked project ID independent of the nearest slide.
- **Three.js / WebGL** renders the image windows on one transparent canvas over the carousel. Drive projection and colour from Embla displacement and per-project reveal values. Keep the canvas hidden from assistive technology. Route pointer hits using projected bounds and retain keyboard access through the real slides. Hide DOM imagery visually only after the canvas is ready. Keep DOM images as the fallback if WebGL fails.
- **GSAP** drives one reversible detail timeline for image bounds, neighbouring previews, glyph masks, ruler, metadata and theme colours. Animate projection parameters during expansion while keeping Embla slide sizes stable. On close, synchronize the underlying track to the selected project before returning control. Use one shared visual update loop and clean up listeners, timelines and GPU resources on unmount.
- **Tailwind CSS** handles layout, responsive sizes, typography and focus states. Use CSS custom properties for animated project colours. Keep the title, ruler, links and metadata in the DOM.

## Compose the resting view

Use the 1832 × 932 recording as your desktop artboard. W and H are the usable viewport dimensions. Hide page overflow. Fill with near-black #121212. Leave the upper and lower thirds almost entirely empty. No panel, borders, rounded corners, shadows, arrows, pills, card labels or persistent spotlight.

- Render 30 ordered images on one continuous horizontal axis. At rest each window is 0.042W × 0.31H, about 77 × 289 px. Pitch is 0.0509W, leaving about 16 px of empty space. Centre every window on y = 0.5H. Roughly 20 slots fit across the screen. Edges clip cleanly.
- Start with the first window centred near x = 0.495W and the rest extending right. The left half is empty. This is a finite strip. At the far end leave empty space on the right. Allow the final image to reach centre. Hold still until input. A centred card at rest can remain dark.
- Each window is a narrow slice through a much wider photographic composition. Use a cover crop around a per-image focal point. Preserve proportions, texture and subject placement as the window changes shape. Use an editorial mix of monochrome portraits, brutalist architecture, objects, landscapes, vivid red basketballs, a desert dome, dark blue graphics and a tent. Use supplied originals when available.
- Pin the tall condensed ARISTIDE wordmark near (1% W, 4% H), about 4.2% W wide and 4% H tall. Underlined ABOUT at upper right. A quiet ruler of 30 short hairline ticks spans about 14% W, centred at y = 6% H. At lower left set INDEPENDENT DEVELOPER / AVAILABLE DEC. 2020. Stack EMAIL, INSTAGRAM, TWITTER right-aligned at lower right. Align bottom baselines near 95% H. Use tiny uppercase neutral sans text, warm grey on charcoal. Keep all this anchored while the strip moves. Use real configurable links.
- Each project owns its image, alt text, focal point, title, manually placed title glyphs, background, accent, index, completion date, type, role, client, summary and Explore URL. Keep one selected ID across all layers.

## Continuous scrolling and deformation

Use a single frame clock with elapsed seconds. Track Embla’s displayed distance, signed displayed velocity, pointer velocity, per-image reveal values and selection progress. Separate browsing, opening, detail and closing. Do not equate the nearest project with a clicked selection.

1. Map the dominant trackpad or wheel delta to horizontal travel, normalizing line and page units. Positive scroll brings later images left. Support direct horizontal drag and touch with release momentum. Ignore clicks after more than 5 px of drag. Leave ordinary hover free to sweep over a stationary strip. Clamp travel to the finite range. No autoplay or forced snapping between cards.
2. Match the smooth start and long coast in Screencast From 2026-12-20 20-39-52.mp4 (0.3–0.9 s and 2.4–3.8 s). For an isolated wheel input, aim for roughly 15% travel after 100 ms, 60% after 300 ms and 98% after one second, easing through the last few pixels without overshoot. Avoid adding a second smoothing pass to the track. Take velocity from displayed distance per second, smooth over about 65 ms on acceleration or reversal and 140 ms on deceleration so the tilt and bump settle softly. Let motion coast to rest without bounce. For calibration the first visible edge travels from about 49% W at 1.37 s to 5% at 3.52 s. The last edge travels from 93% at 5.27 s to 74% at 5.53 s, 65.5% at 5.80 s and 60.5% at 6.60 s. Support rapid reversals and much faster flicks.
3. Use horizontal-scroll-w-expand.mp4 at 13.8–14.7 s and 15.5–16.35 s for direction and colour. Use the smaller bump in Screencast From 2026-12-20 20-20-16.mp4 at 9.1–9.85 s and 16.9–17.7 s for scale. Keep slow travel nearly flat. During a fast flick, reveal a small group of photos in colour and tilt them in perspective with the direction of travel. The leading vertical edge grows taller, the trailing edge recedes, and the top and bottom edges slope symmetrically. Mirror this on reversal. Let the tilt and colour fade as the strip settles.
4. Keep the crest modest and the photos readable. At maximum speed target about 37% H at the centre of a slice, about 39% H at its tallest edge, and at most 1.26 times resting width. Use s = smoothstep(0.08, 1.35, abs(velocity)/W), d = tanh(velocity/W), peak = 0.5 − 0.035d and g = exp(−((u − peak)/0.21)²). Scale height by 1 + s × (0.22g − 0.025) and project horizontal coordinates to u + 0.26s × (u − peak)g. Add a signed perspective slope of 0.05d × s × g to the natural curve. Keep pointer bounds and fallback imagery aligned. Fade deformation out on expansion and disable it for reduced motion.

## Dark monochrome to colour

The inactive treatment resembles a dim photographic proof. Preserve tonal polarity. Whites become grey and shadows stay dark. Start with grayscale(1) brightness(0.38), or mix luminance into the stage colour at roughly 35% opacity. No literal invert filter. The active state shows the original photograph at full luminance and saturation. A black-and-white original simply brightens.

- Hit-test the actual moving image under the pointer every frame, including when the pointer is still. Hover or keyboard focus reveals the whole slice without expanding its bounds. Blank gutters release hover. Returning to a fading slice continues from its current value.
- Track pointer distance per second separately from strip speed. Suggested normalized speed q = smoothstep(0.05, 1.25, relativeSpeed/W), using pointer motion relative to the projected window. Increase reveal speed as q rises. Use exponential approach to 1 with a time constant interpolated from 110 ms to 22 ms. On exit decay toward 0 over a 150–230 ms time constant. Test for crossed windows between pointer samples so a fast sweep leaves a short fading trail. Do not switch every card on simultaneously.
- Give quick scrolling a local reveal around the moving crest even when no pointer is over a slice. Start with a soft zone about 1–2 pitches wide at moderate speed and 5–7 pitches wide at maximum. Combine hover, focus, trail and speed contributions by maximum, clamped to 1. Fast movement should produce a small cluster of bright images with dimmer edges. At rest this contribution vanishes. Compare 5.27 s, 14.00 s, 14.90 s and the stationary sweep around 36–38 s. At 23.3 s the red basketball slice is bright while the rest stay dark. No page theme change on hover alone.

## Click and expand in place

Capture current projected positions and browse offset on activation. Cancel inertia, lock browse input and pin the clicked image at full colour. Animate from those exact bounds. The image starts widening while it moves toward centre. No preliminary snap, hard cut, duplicate photo, detached modal or switch to a different crop.

Use the DRIBBBLE project as a timing test. Frame 503 at 23.630 s is still narrow. Frame 504 at 23.685 s is already opening. Approximate target rectangles follow. Interpolate smoothly between samples with strong initial acceleration into a long ease-out.

| Clip time | Centre x / W | Width / W | Height / H |
|---|---:|---:|---:|
| 23.63 | .594 | .042 | .31 |
| 23.77 | .547 | .25 | .41 |
| 24.00 | .513 | .365 | .47 |
| 24.33 | .496 | .42 | .49 |
| 25.00 | .495 | .447 | .50 |

Keep y at half height. The settled landscape image spans approximately x 27.1–71.8%, y 25–75%. At reference size this is about 819 × 466 px. Reveal the missing sides of the image as it opens. Animate the image scale just enough to cover its growing height. Keep the subject continuous.

Transform the whole row. Nearest neighbours also grow into landscape previews and move outward. At rest in detail view the left preview ends at 17.5% W and the right begins at 81.3% W. Their heights match the hero and the empty gaps are about 9.5% W. A useful final centre for item j is (0.495 + 0.542 × (j − selectedIndex))W. Interpolate from each captured rectangle. Distant slices leave the screen progressively. Where there is no neighbour leave background. Tint the side previews heavily toward the new page background, preserving faint readable imagery. Allow a hovered preview to brighten. Keep the selected image clear.

## Project-specific art direction

Change the entire backdrop and the persistent interface ink independently. Interpolate from the current colours and let the backdrop settle slightly later than the first image movement. Use a separate foreground title layer above all imagery. Sample palette starting points from the recording, adjustable per project.

| Time | Subject and title | Stage | Accent |
|---|---|---|---|
| 19.5 s | folded monochrome form, P & H | #bcbcbc | #ded8d1 |
| 25 s and 32.25 s | red basketballs, DRIBBBLE | #19191c | #ff899b |
| 28.84 s | monochrome portrait, ALL YOUR / DAYS | #d0ccc3 | #62c295 |
| 41.4 s | desert dome, BEN / MINGO | #879ea0 | #e1e3ab |
| 45.5 s | tent, EPICURRENCE / Nº 6 | #a5a5a5 | #ca998a |

- Use extremely tall, heavy, narrow uppercase letters with squared counters and clipped corners. Match an individual cap height of about 27.5% H and typical glyph width of 2.7–3.5% W. Use custom vector letters or a compressed display face if the original is unavailable. No outlines or shadows.
- Place glyphs individually across the page, overlapping the image and surrounding whitespace. First row runs from 17% to 45% H. Second row, when present, runs from 45% to 73% H. Preserve deliberate clusters and enormous gaps. For DRIBBBLE approximate left edges in vw are 10.5, 20.7, 33, 35.6, 49, 52, 66.5, 78.5. For ALL YOUR / DAYS cluster ALL at the left, YOUR over the right half and distribute DAYS beneath. Store per-project positions instead of using uniform letter spacing.
- Begin revealing letters roughly 70–100 ms into opening. Stagger from left to right in overlapping groups. Expand from thin vertical slivers to full glyphs using local masks or horizontal scale about each glyph's centre. At 23.77 only the leading fragments show. By 24.00 most letters are readable, by 24.33 the title is complete. Keep the text frontmost and pointer-transparent. Give assistive technology one complete title.
- Open a gap in the top ruler at the selected ordinal. Show the current number, a tiny outlined landscape rectangle, then the total, e.g. 13 ▭ 30. Keep remaining ticks faint on either side. Apply accent to wordmark, About, footer links, counter and detail text.
- Bring in the bottom content last, around 0.55–1.0 s. Centre underlined EXPLORE at 85.5% H, followed by a fine vertical rule and tiny plus near 94% H. Under the left edge of the hero, align four tiny indexed rows for COMPLETED, TYPE, ROLE and CLIENT with values in a second column. Put a two-line uppercase summary under the right half. Preserve the outer footer. For the basketball example use November 2019, Inspirational, Front-end dev & motion, Dribbble, and a short description of the creative social platform. Use subtle staggered clipping on entry.

## Return and robustness

Support click on the hero or empty stage to collapse, Escape to close, and a separate Explore link. These bindings are implementation choices. Keep navigation and links independent. On close, retract metadata immediately, squeeze the letters into hairlines, contract the hero and previews together, and restore the narrow row. At 25.63 s title slivers remain and the image is about 21% W. Around 25.8–26 s the strip is back, with the selected image still near the middle and fading to grey. Restore the stage and corner ink with a slower tail. Resume browsing from the current visual position with zero stale momentum. Permit interruption and reversal without jumps, including the short second opening at 31.7–32.7 s. Recompute geometry on resize and avoid loading flashes.

Keep the reference desktop proportions primary. For narrow screens increase slice width for touch, show fewer items, fit the hero inside the viewport, recompose title positions and stack metadata without clipping. Provide keyboard browsing, Enter to open, visible focus, accessible names, reduced motion and readable text contrast. These are adaptations beyond the desktop capture.

## Acceptance checks

Compare the initial view, quiet end at 7 s, fast-scroll colour and mirrored tilt in both directions, with the smaller bump at 17.5 s in the 20-20-16 recording, isolated hover at 23.33 s, mid-open at 23.77 s, settled detail at 25 s, close at 25.63 s and two-row title at 28.84 s. Test slow hover, rapid sweep, scroll under a still pointer, direction reversal, both ends, opening an off-centre item, closing mid-animation, and switching projects. Verify the same image and index remain paired, the stage clears its previous accent, and timing remains consistent at 60 and 120 Hz.

### Exit and scroll refinement (20-09-46 recording, 24.7–25.6 s)

- Escape releases the selected colour immediately. Fade the strip back to dim monochrome. Only the slice actually under the pointer stays in colour at rest. A click or Escape-induced focus ring must never latch colour. Fresh keyboard navigation still reveals the focused slice.
- A nonzero wheel or trackpad gesture during opening or detail starts dismissal and moves the strip in the same gesture. Centre the selected project on the underlying track without a visible jump. Feed the first delta and all following deltas, including reversals, into normal finite Embla travel while the image contracts. Keep the moving wave and local colour response. Do not snap back to the selection at the end.
- Ease in and out from the current rendered state. Retract metadata in about 120 ms and letters in 220 ms. Contract the hero and previews with a gentle sinusoidal ease-in-out over roughly 680 ms, with a slower 900 ms background and ink fade. Respect reduced motion.
- Test Escape both over a gutter and over a stationary slice. Check single wheel ticks, continuous trackpad input, direction changes and dismissal mid-open.
