# Implementation prompt — Interactive embossed dot field

## Brief

Build a reusable React and TypeScript dot background. Show it on a full-screen page with a light/dark toggle. The profile card and header mentioned below are optional integration examples. When the recording is unavailable, use the measurements and behavior below. Recreate the visual character and motion of the supplied recording with close attention to the spacing, low contrast at rest, the local deformation of the grid, and how individual dots grow darker, larger and more widely spaced near an input point.

The result should feel like a finely embossed paper surface reacting to a small invisible force. It should look deliberate and beautifully still when there is no interaction, respond effortlessly to the pointer, and settle without residual motion.

Reference recording: `Screencast From 2026-12-19 16-14-11.mp4`

The source is 436 × 236 pixels, 60 fps, 20.46 seconds. It is a cropped recording of the background. Treat the video as the authority for the light theme and motion. Use the dark palette and accessibility behavior specified below for states absent from the recording.

## 1. Reference observations

| Time | Visible behavior |
|---|---|
| 0–0.75 s | Fully settled square grid on warm off-white paper. Tiny dots are almost invisible toward the lower area, with a slightly brighter rim and more contrast near the top. |
| 1–2.5 s | A local cluster enters from the left and moves toward the upper left. Dots spread radially away from its center, become darker and grow. Rows around it bend naturally while distant rows stay aligned. |
| 4–8 s | The deformation travels across the center and changes direction. Dot spacing opens around the moving center and smoothly contracts behind it. |
| 10–12.5 s | The effect reaches the right side and crosses through the lower-middle area. It remains localized even when traversing a large distance. |
| 13–14.5 s | A concentrated cluster reaches the upper-right edge, holds briefly, and then the grid relaxes. The resting pattern becomes almost perfectly regular again. |
| 16–18 s | Re-entry from the upper-right creates a fresh response, which fades as the influence passes toward the middle. No persistent distortion remains. |
| 20–20.46 s | The field is nearly settled, retaining its original grid and paper tone. |

The pointer itself is absent from the capture. The timestamps describe visible dot behavior, and the exact input path and force curve must be inferred. The spatial deformation, increase in dot size and contrast are the important characteristics.

## 2. Visual design

Render a single continuous square lattice across the entire visible viewport, including behind the profile card and header. Dots are actual individually displaced marks, with a fixed grid that supplies immutable rest positions. Preserve the impression of fine pinholes pressed into paper.

### Starting measurements

Use these CSS-pixel values for calibration. The rest pitch can be measured from the recording. Radius, colors and deformation values below are starting estimates to refine visually against the original frames.

| Property | Target |
|---|---|
| Horizontal and vertical grid pitch | 24 px |
| Resting dot radius | 0.9–1.15 px |
| Resting rim | Approximately 0.5–0.8 px beyond the core, softly antialiased |
| Maximum active dot radius | 1.9–2.2 px |
| Influence radius | 105–120 px, approximately five grid intervals |
| Maximum radial displacement | 12–15 px |
| Paper tone sampled from the recording | Around `#f1ebe6`, with a subtle transition from `#efe9e4` near the top |
| Resting core, lower field | Approximately `#e5dfda` |
| Resting core, upper edge | Approximately `#d9d3ce` |
| Resting rim | A very faint lighter shade than the local paper |
| Strong active core | Warm neutral gray, around `#89837e` at full strength |

The reference has a restrained top-edge treatment. Resting dots near the top have a little more definition, easing into a quieter but still visible grid below about 50 CSS px. Keep the paper color virtually uniform. Do not introduce a visible spotlight, colored radial wash, vignette or separate cursor halo.

### Theme integration

The light reference is intentionally warm and neutral. Use the profile page's existing background color as the canvas substrate if required by the existing palette, keeping the relative contrast from the recording. The values above are direct visual targets when calibrating an isolated comparison.

For dark mode, preserve the geometry and motion. Invert the contrast relationship: dots brighten locally instead of becoming nearly black. Use the existing page's dark paper tone (`#111715`), quiet dots around `#344139`, stronger active dots around `#89968b`, and a discreet darker or lighter rim for depth. Keep the active marks desaturated and avoid a green neon glow. Dark mode is a proposed equivalent because the video contains light mode only.

## 3. Motion and physical behavior

### Deform positions in two dimensions

Give each dot a stable home position (gx, gy). Calculate the vector from the smoothed input point to that home position, its distance, and a smooth radial influence. Push nearby dots outward along this vector. This should open a small breathing pocket in the regular grid, as seen around 2 s and 10 s. Do not translate the whole grid, distort a background image, or simply recolor fixed dots.

Use a compact falloff that becomes exactly zero at the edge of the effect, with zero slope at the boundary. For example, use the following conceptual model and tune it in visual review:

```text
t = clamp(distance / influenceRadius, 0, 1)
influence = (1 - t*t)^2
direction = (home - pointer) / max(distance, epsilon)

push = maximumPush * smoothstep(0, 0.20, t) * influence
targetOffset = direction * push * activation
targetRadius = mix(restingRadius, activeRadius, influence * activation)
targetContrast = mix(restingContrast, activeContrast, influence * activation)
```

The center must remain numerically stable when a pointer lands exactly on a dot. The displacement builds quickly as distance increases from zero, peaks in the inner portion of the field, and eases to zero outside it. Size, contrast and displacement share the same spatial field but may have slightly different falloff curves to match the clip. Allow the dots to move naturally beyond their original grid cells while maintaining a single visible dot for every home position.

### Temporal response

Use continuous interpolation toward the current target, based on elapsed time. The curve should feel soft and damped, with no snapping, ringing, overshoot or jitter. A useful starting point is 35–60 ms of smoothing during movement and 90–130 ms during release, with full return to rest in roughly 300–450 ms. Snap only tiny subpixel residuals to their exact resting values so the background eventually stops rendering.

During fast motion, the field should keep up closely while the previous deformation relaxes. A dot should move from its existing position toward a new target or back home. Avoid teleporting the entire active cluster, leaving a trail of permanently displaced dots, or introducing a second copy of a dot. A stationary pointer may hold a stable deformation indefinitely. It should not cause dots to continue vibrating or expand uncontrollably.

## 4. Required states

| State | Expected response |
|---|---|
| Initial paint | Show the full static lattice immediately, with no first-frame flash, animation entrance or pointer influence at the origin. |
| Idle without input | Every dot is at its original position and resting size and contrast. No animation loop runs. |
| Pointer enters | Influence ramps smoothly from zero using the real pointer coordinates. |
| Slow movement | Nearby rows bend and dots become larger and darker in light mode. At the radius boundary, the rest grid remains perfectly aligned. |
| Fast sweep or abrupt direction change | The deformation follows the new position while affected dots behind it independently settle. No visible jumps, holes, duplicate cores or harsh circular boundary. |
| Stationary pointer | The deformation reaches equilibrium, holds its shape without pulsing, and stops requesting frames once settled. |
| Pointer exactly over a dot | Stable deterministic result. No division by zero, erratic movement or missing mark. |
| Pointer near any viewport edge or corner | The local field clips naturally at the viewport boundary. Its center is not artificially clamped away from the edge. |
| Pointer leaves the viewport, window loses focus or input is cancelled | Influence decays and every changed mark returns to its exact home position. Clear stale input state. |
| Re-entry during settling | Continue from the current dot positions toward the fresh target, without an abrupt reset. |
| Pointer moving over the profile card or a control | The background remains visually behind the interface and responds consistently to the global pointer. It must never capture clicks, drags, selection or scrolling. |
| Mouse press and drag | The dot field continues its normal movement response while the card or control owns the gesture. No extra click burst or competing drag mechanics. |
| Touch and coarse pointers | Render the complete quiet field. Ordinary taps and vertical scrolling remain native. Do not synthesize a lingering mouse-hover deformation. |
| Reduced motion | Display the quiet field immediately. If the preference changes while interacting, clear the deformation and stop animation. |
| Theme change, including during movement | Update all core and rim colors against the new page background without a light flash, stale canvas colors or resetting the page's persistent theme selection. |
| Viewport resize, rotation, browser zoom or DPR change | Correctly resize the backing surface, maintain a 24 CSS-pixel pitch, adjust grid bounds, and keep the field crisp. Preserve grid anchoring. |
| Page scroll | The background covers the viewport continuously. The lattice has no deliberate parallax or scroll-driven distortion. |
| Hidden tab and resume | Stop animation work while hidden. On resume, restore the quiet field with fresh input only. |
| Canvas unavailable | The page still displays a CSS radial-gradient dot lattice with equivalent pitch and quiet contrast, without animation. |

## 5. Implementation guidance

Work with the existing `Dots({ dark })` component in `src/App.tsx` and its canvas CSS in `src/App.css`. The current renderer already has a 24 px grid and a basic localized pointer influence. Extend that implementation rather than introduce a second background layer. Keep existing card interactions, theme persistence and page content working.

- Native Canvas 2D is sufficient. Use one decorative, viewport-sized canvas with a dedicated class, `aria-hidden="true"` and `pointer-events: none`. Scope its CSS so it cannot affect future canvases such as the card visual. Position it within a predictable stacking context behind the content and above the paper fill.
- Use CSS pixels for pointer coordinates, positions, radii and force calculations. Size the backing store to the actual canvas bounds times device pixel ratio, capped at 2. Reset the context transform when rescaling. Convert viewport coordinates to canvas-local coordinates when needed.
- Use immutable grid anchors and store only the per-dot animated values necessary to settle correctly. Cache the static grid or draw a batched path for unchanged dots. Draw displaced dots exactly once, with the rim travelling with the core. Avoid a fixed static grid underneath the displaced dots that would leave double marks or gaps.
- Use one scheduled `requestAnimationFrame` at a time. Pointer events update the input target, rather than performing a React render or painting directly. Stop the animation once the active values settle, and schedule fresh work on input or meaningful geometry or theme changes.
- Keep the hot loop allocation-free where practical. Restrict animated updates to nearby or still-settling dots. Profiling must show that the field does not compete with the existing draggable profile card.
- Subscribe to the relevant pointer, resize, visibility and motion-preference changes. Remove listeners and cancel pending animation frames on unmount. Make mount and cleanup safe under React Strict Mode.
- Use the existing theme state. Do not add new controls, user-facing copy, third-party particles libraries, WebGL, or dependencies for this effect.

## 6. Visual and functional acceptance

First calibrate a 436 × 236 CSS-pixel crop using the reference resolution. Compare frames at the resting state (0 s), a concentrated active cluster (2 s), a centered deformation (6 s), a right-edge interaction (10 s) and a settled frame (14.5 s). Align the rest grid phase when comparing a crop. The reference's first visible dots occur around x = 18 px and y = 2 px, reflecting its crop origin; the application may use its existing stable grid origin.

Capture both a still frame and a short interaction recording. Review at normal playback speed and examine consecutive frames during abrupt pointer movement and release. Confirm:

- The rest grid has identical horizontal and vertical pitch, extremely low contrast, softly defined individual cores and a subtle top-edge treatment.
- At full influence, several nearby rows visibly bow outward, active dots reach roughly twice their resting diameter, and marks become clearly more visible without turning black.
- Well outside the radius, grid positions and appearance remain unaffected. No fading square patch, hard circular edge or cursor-shaped overlay appears.
- The current deformation holds when input stops inside the viewport, and the grid becomes fully quiet after leave or cancellation. Re-entry is seamless.
- There is never more than one rendered core per grid position. There are no ghost dots, residual erase rectangles, blurred streaks or visible canvas boundaries.
- Test at 1440 × 900, 1024 × 768, 768 × 1024, 390 × 844 and 320 px wide, in both themes. Confirm a high-DPR mobile device or emulation, keyboard operation, card dragging, scrolling, reduced motion, resizing and switching themes during movement.
- Use browser performance tooling to confirm smooth interaction at normal display refresh rates, no repeated rendering when settled or hidden, no React updates from pointer movement, and no listener or animation leak after remount.
- Run the repo's existing lint and production build commands and fix any regressions caused by the changes.

The effect is complete when a viewer recognizes the same paper texture and elastic, localized deformation from the original clip, the field remains an understated background for the profile, and every input and lifecycle state above behaves predictably.
