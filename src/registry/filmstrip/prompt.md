# Filmstrip carousel

Build a responsive, full-viewport photo carousel in React and TypeScript. Show only the image strip on a near-black background. Keep the surrounding space empty while browsing. Reveal the project details only when a photo expands.

## Implementation

- **shadcn/ui** must provide the actual [Carousel](https://ui.shadcn.com/docs/components/carousel) base. Compose Carousel, CarouselContent and one CarouselItem per image. Keep a focusable image control and accessible image in each item. Omit visible previous/next arrows. Override default slide widths, padding and track margins to match the measurements below.
- **Embla Carousel** inside shadcn owns horizontal travel and drag momentum. Use one instance with centred alignment, finite ends, free dragging and space for the first and last slides to reach centre. Connect wheel input to that same track. Read continuous displacement for rendering and velocity. Keep the clicked image ID independent of the nearest slide.
- **Three.js / WebGL** renders the image windows on one transparent canvas over the carousel. Drive projection and colour from Embla displacement and per-image reveal values. Keep the canvas hidden from assistive technology. Route pointer hits using projected bounds and retain keyboard access through the real slides. Hide DOM imagery visually only after the canvas is ready. Keep DOM images as the fallback if WebGL fails.
- **GSAP** drives one reversible detail timeline for image bounds, neighbouring previews, typography, project details and theme colours. Animate projection parameters during expansion while keeping Embla slide sizes stable. On close, synchronize the underlying track to the selected image before returning control. Use one shared visual update loop and clean up listeners, timelines and GPU resources on unmount.
- **Tailwind CSS** handles layout, responsive sizes, and focus states.

## Compose the resting view

Use 1832 × 932 as your desktop artboard. W and H are the usable viewport dimensions. Hide page overflow. Fill with near-black #121212. Leave the upper and lower thirds almost entirely empty. No panel, borders, rounded corners, shadows, arrows, pills, card labels or persistent spotlight.

- Render 30 ordered images on one continuous horizontal axis. At rest each window is 0.042W × 0.31H, about 77 × 289 px. Pitch is 0.0509W, leaving about 16 px of empty space. Centre every window on y = 0.5H. Roughly 20 slots fit across the screen. Edges clip cleanly.
- Start with the first window centred near x = 0.495W and the rest extending right. The left half is empty. This is a finite strip. At the far end leave empty space on the right. Allow the final image to reach centre. Hold still until input. A centred card at rest can remain dark.
- Each window is a narrow slice through a much wider photographic composition. Use a cover crop around a per-image focal point. Preserve proportions, texture and subject placement as the window changes shape. Use an editorial mix of monochrome portraits, brutalist architecture, objects, landscapes, vivid red basketballs, a desert dome, dark blue graphics and a tent. Use supplied originals when available.
## Continuous scrolling and deformation

Use a single frame clock with elapsed seconds. Track Embla’s displayed distance, signed displayed velocity, pointer velocity, per-image reveal values and selection progress. Separate browsing, opening, detail and closing. Do not equate the nearest image with a clicked selection.

1. Map the dominant trackpad or wheel delta to horizontal travel, normalizing line and page units. Positive scroll brings later images left. Support direct horizontal drag and touch with release momentum. Ignore clicks after more than 5 px of drag. Leave ordinary hover free to sweep over a stationary strip. Clamp travel to the finite range. No autoplay or forced snapping between cards.
2. For an isolated wheel input, aim for roughly 15% travel after 100 ms, 60% after 300 ms and 98% after one second, easing through the last few pixels without overshoot. Avoid adding a second smoothing pass to the track. Take velocity from displayed distance per second, smooth over about 65 ms on acceleration or reversal and 140 ms on deceleration so the tilt and bump settle softly. Let motion coast to rest without bounce. Support rapid reversals and much faster flicks.
3. Keep slow travel nearly flat. During a fast flick, reveal a small group of photos in colour and tilt them in perspective with the direction of travel. The leading vertical edge grows taller, the trailing edge recedes, and the top and bottom edges slope symmetrically. Mirror this on reversal. Let the tilt and colour fade as the strip settles.
4. Keep the crest modest and the photos readable. At maximum speed target about 37% H at the centre of a slice, about 39% H at its tallest edge, and at most 1.26 times resting width. Use s = smoothstep(0.08, 1.35, abs(velocity)/W), d = tanh(velocity/W), peak = 0.5 − 0.035d and g = exp(−((u − peak)/0.21)²). Scale height by 1 + s × (0.22g − 0.025) and project horizontal coordinates to u + 0.26s × (u − peak)g. Add a signed perspective slope of 0.05d × s × g to the natural curve. Keep pointer bounds and fallback imagery aligned. Fade deformation out on expansion and disable it for reduced motion.

## Dark monochrome to colour

The inactive treatment resembles a dim photographic proof. Preserve tonal polarity. Whites become grey and shadows stay dark. Start with grayscale(1) brightness(0.38), or mix luminance into the stage colour at roughly 35% opacity. No literal invert filter. The active state shows the original photograph at full luminance and saturation. A black-and-white original simply brightens.

- Hit-test the actual moving image under the pointer every frame, including when the pointer is still. Hover or keyboard focus reveals the whole slice without expanding its bounds. Blank gutters release hover. Returning to a fading slice continues from its current value.
- Track pointer distance per second separately from strip speed. Suggested normalized speed q = smoothstep(0.05, 1.25, relativeSpeed/W), using pointer motion relative to the projected window. Increase reveal speed as q rises. Use exponential approach to 1 with a time constant interpolated from 110 ms to 22 ms. On exit decay toward 0 over a 150–230 ms time constant. Test for crossed windows between pointer samples so a fast sweep leaves a short fading trail. Do not switch every card on simultaneously.
- Give quick scrolling a local reveal around the moving crest even when no pointer is over a slice. Start with a soft zone about 1–2 pitches wide at moderate speed and 5–7 pitches wide at maximum. Combine hover, focus, trail and speed contributions by maximum, clamped to 1. Fast movement should produce a small cluster of bright images with dimmer edges. At rest this contribution vanishes.

## Click and expand in place

Cancel momentum and expand the clicked photograph from its current position to the center over 1.37 seconds with an exponential ease-out. Target 44.7% of the viewport width and 50% of its height. Dim adjacent previews and retain the same focal point throughout. A click on another preview switches photos. Close on Escape, a second click or a click outside. Return smoothly to the selected position in the strip.

## Expanded project

- Store a background colour, accent, title, glyph positions, completion date, type, role, client, summary and Explore URL with each photograph. Animate the background and accent over 950 ms. For the basketball photo use #19191c and #ff899b with the title Dribbble.
- Overlay tall condensed uppercase letters in the accent colour. Use Anton with individually positioned SVG glyphs across the image and surrounding space. Start at 17% of viewport height, use a 27.5% cap height and start a second line at 45% when needed. Reveal each letter from a thin vertical sliver in a left-to-right stagger. Provide one accessible title.
- Center a ruler above the photo with a tick per image and the current number and total. Stagger in four indexed rows below the image for completed, type, role and client. Add a short summary and an underlined Explore link. Keep the project information legible against light backgrounds and stack it on narrow screens.
- On dismissal hide the details over 120 ms, squeeze the letters away over 220 ms, contract the photo over 680 ms and restore the neutral palette over 900 ms. Scrolling should dismiss the detail and continue moving the strip in one gesture.

## Controls and accessibility

- Expose `sliceHeight` as the resting height in viewport percent (default 31) and `wave` as the strength of the scroll deformation (0 to 1, default 1).
- On narrow or portrait screens use 12% width, 15% pitch and an expanded size of 82% by 36%.
- Support arrow keys, Home, End, Enter and Space, visible keyboard focus, descriptive alt text and reduced motion. Check that dragging never accidentally expands an image.
