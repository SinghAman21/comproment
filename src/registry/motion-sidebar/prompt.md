# Recreate the sidebar interaction

Default to the interactive folder navigation variant below. Use local state for standalone previews. The video navigation reference is available through the videoNavigation prop. In production connect the folder form to the host save action.

Build a working, pointer-driven sidebar matching the supplied recording. Use the host project's components and typography where available. For a standalone demo use the layout below. Implement real interactive elements and render the motion live. Keep the camera fixed. The recording is a crop of a larger interface. Never animate the crop, draw a fake pointer, or play the frames as the UI.

## Reading the reference

reference.png is a 4 × 4 contact sheet. Read left to right, then down. Corresponding PNG numbers are
- 0001, 0022, 0040, 0086 — rest, left glow, right glow, transfer between rows
- 0120, 0178, 0265, 0276 — selection flash, pressed Shorts, disclosure hover, start of collapse
- 0278, 0280, 0281, 0285 — closing, nearly closed, closed, opening
- 0287, 0307, 0310, 0332 — partial reveal, settling, open, nested hover transfer

All dimensions are approximate display pixels at 238 × 364. Match the silhouettes and timing before fine-tuning colors. The pointer is invisible. Pointer positions, easing and effect construction below are implementation estimates inferred from pixels.

## Resting scene

Use a near-black #0f0f0f background. Keep a hamburger centered at (38,27) and the compact YouTube IN brand beginning near x74 in a stationary header. Use supplied brand assets where available. Set white 14px Roboto or similar, regular weight, medium for selected. Use 20–24px line icons with roughly 2px strokes.

Top-level rows span x14–218, height 40, radius 20, pitch 42. Icon center x38, label left x74, disclosure center x198. Home, Shorts, You center at y87,129,171. Start with Shorts selected, solid icon and #242424 pill. Home has an outlined house. You is expanded with an outlined account icon and an upward chevron.

History, Playlists, Watch Later center at y213,255,297. Indent their pills to x31, icons to x55 and text to x91. A fine muted gray vertical rule at x29 starts at y193 and curves right at its lower tip near x37,y297. Subscriptions sits at y339 with a down chevron. When You closes, Subscriptions moves to y213, followed by expanded More at 255, YouTube Premium at 297 and YouTube Music at 339. Clip the viewport below 364.

## Hover and selection

1. Keep selection, hover and press independent. Selected Shorts stays lit while Home is hovered. Give each row its own clipped background behind its icon and text. Do not slide a single pill vertically between rows.
2. On enter fade in a charcoal #262626 capsule over about 180–240ms, ease out. Enlarge very slightly around its center to about 210 × 42 for a main row. Scale the visual layer only. Content remains aligned. On exit return to rest over about 200–260ms. Interrupt and reverse from the current state. A fast crossing leaves two partially lit neighbors for a moment.
3. Inside the pill add a wide feathered highlight following local pointer X. Try a white radial gradient at 7–8% opacity at center, transparent by about 110px horizontally, 75px vertically. Clamp to the row, smooth over roughly 60ms. Compare frames 22 and 40. The bright region travels from near x50 to x160 while the label stays still. Target grayscale 54 at peak and 38 at the far edge. For an already selected row target a brighter peak around 67. No hard spotlight edge, continuous automatic sweep or external shadow.
4. During activation ease the capsule back toward resting size, tint the broad highlight dusty rose and briefly intensify it. At frame 120 near (125,78) the color reaches #5f4750, falling to #413a3d by frame 130. Use a soft blush fading toward dark edges. On successful selection swap the solid and outline icons and transfer the persistent fill. Release the tint smoothly back to neutral hover. A thin red loading line at the top is separate navigation feedback. Include it only for a full recording match.
5. The You chevron has its own 32px circular hover surface #404040 centered at (198,171). Fade the full-row glow away when entering this control. Keep the circle visible while the pointer stays there, including during toggles.

## Folder navigation variant

Use the host library’s folder links, counts, colors and existing folder icons. Keep the thin neutral connector behind the whole expanded list. Overlay a 2px primary-color line from the top through every row before the active folder. Stop exactly halfway down the active row and curve the tip right toward its icon. Use actual row heights so long names can wrap. Keep the rest of the line neutral, including the creation row. Only the current destination (aria-current="page") determines the fill. Hovering, typing and creating a folder must not change selection. When General is active, leave the whole folder guide neutral.

Space the folder rows 4px apart with 44px minimum hit areas. Leave 8px between the curved connector tip and the resting pill, including the final dotted field. Align icons 10px inside each row and leave 10px from icon to text. Count the dotted field’s 2px border as part of its inset. Keep icons and labels still as the tick appears.

Animate the blue connector as a single continuous stroke with a fixed top and a rounded moving tip. For a folder change, begin at the currently displayed height. Over 410ms, pull back opposite the travel direction by 9% of the distance, capped at 4px, easing out through 16% of the duration. Reverse smoothly and glide to 75% of that pullback distance past the destination by 72% using cubic-bezier(.32,0,.18,1). Ease back to the exact row center by 100% and stop. Mirror the motion for upward travel. Clamp height at zero. Keep the stroke width and bend radius constant. Do not move the labels. A rapid second selection interrupts from the visible tip. Preserve the outgoing height across same-library route changes. Snap into place on initial load, resize and reduced motion.

### Inline folder creation

Show owners a 44px-high rounded field with a 2px dotted border as the last item. Use the existing 17px outline folder icon, “New folder” placeholder and an accessible “Folder name” label. Retain the mobile picker and place the field beneath it on small screens.

Reserve a 28 × 28px slot at the right edge for a blue circular submit button with a white check. Keep the button mounted. Use a centered transform origin and transition only opacity and transform. The input, caret and icon must stay in place throughout.

| Trigger | Button behavior |
| --- | --- |
| Empty or whitespace only | Set opacity to 0 and transform to `translateX(3px) scale(.78)`. Disable the button, remove it from the accessibility tree and ignore pointer events. |
| First non-space character | Enable “Create folder”. Fade to opacity 1 over 130ms with `ease-out`. Return to `translateX(0) scale(1)` over 210ms with `cubic-bezier(.22, 1.45, .36, 1)` for a slight overshoot. |
| Continue typing | Leave the button visible. Do not replay the entrance. |
| Hover or press | Scale to 1.05 only on fine pointers that support hover. Press to .94 over 90ms with `ease-out`. Release to the appropriate hover or resting scale. |
| Clear, delete to whitespace or save successfully | Disable immediately. Fade out over 110ms with `ease-in` and return to the hidden transform over 140ms with `cubic-bezier(.4, 0, .8, .4)`. Start both transitions together. |
| Reverse direction mid-transition | Continue from the current opacity, position and scale. Use interruptible CSS transitions without timers or remounting. |
| Reduced motion | Switch visibility immediately and skip transforms, including hover and press. |

Submit by click or Enter. Trim the name, enforce the 64-character limit and prevent duplicate requests. While saving, make the field read-only, disable the button and replace the check with a spinner in the same circle. On success, expand the new row above the field over 300ms using the existing folder icon, count, link and hover behavior. Keep the current selection, announce success and clear the focused field. On failure, preserve the name, restore the check and announce the error.

### Folder interaction checks

- Type a space, then a letter. Verify the check appears only after the letter and the input width stays constant.
- Clear the input and type again 50ms later. The exit should reverse smoothly without a flash.
- Try both Enter and click. Test a delayed save, a failed save and a duplicate name. Confirm only one row appears for each folder.
- Switch between the first and last folders during motion. Verify the connector lands at the active row’s center, including when a label wraps.
- Repeat with reduced motion and confirm a non-owner has no creation controls.

## Disclosure choreography

Keep the header and first three rows pinned. Animate one in-flow child region from 126px to zero and back. Every following row moves by the same amount, preserving its spacing. Do not scale glyphs. Rotate the chevron around its center through a right-facing intermediate pose, clockwise from up to down on close and counterclockwise on open. Finish the rotation near the end of the height change. Shorten the connector with the reveal, retaining the curved tip.

Fade children out quickly together on close. By frame 278 they are invisible while a gap remains. On open reveal from top to bottom using clipping and a soft opacity transition per row. History is visible by frame 287 while the next two rows are still hidden. Playlists follows, then Watch Later. Keep each child at its final baseline. Avoid bouncing or overshooting.

For high fidelity use these piecewise keyframes from the second toggle pair. Times are ms from the last stationary sample. Heights are estimated from displacement of the Subscriptions chevron. Interpolate smoothly between samples. The precise input time falls between recorded frames.

| Closing ms | Height px | Opening ms | Height px |
|---:|---:|---:|---:|
|0|126|0|0|
|43|121|34|1|
|93|83|67|5|
|126|63|117|26|
|176|13|196|49|
|210|5|243|77|
|261|0|284|116|
| | |334|121|
| | |386|125|
| | |462|126|

Support rapid retoggling from the current height. Use a keyboard-operable disclosure button with aria-expanded and aria-controls. Remove hidden children from focus order, preserve visible focus, mark the active destination with aria-current, and honor reduced motion by applying final states immediately.

## Playback checklist

Use this sequence for verification only. Production behavior responds to input.
- 0–0.34s hold. Through 4.3s move across Home several times, first toward the left then back right.
- 4.37s cross to Shorts. Around 5.2s return to Home. Select Home around 5.84s. Hover Shorts from 7.74s, press around 8.9s and restore Shorts selection around 9.71s.
- 10.31–12.84s move across You, briefly leave and return, then settle on its arrow.
- 13.32–13.62s close. 14.39–14.79s open. 15.38–15.64s close. 16.22–16.69s open. Pause between actions.
- Around 17.69s move down through History, Playlists and Watch Later, reverse around 19.4s, pass through You and Shorts, then leave. End with Shorts selected and You expanded.

Compare at native size and slow speed. Check that no label jumps, selected and hovered backgrounds coexist, and Subscriptions travels exactly three row pitches. The source has variable frame intervals. Use motion.csv seconds and duration_ms for comparisons, never frame number divided by a fixed FPS. Each CSV row matches one four-digit PNG. changed_pixels counts red-channel differences greater than 6 from the previous image. Remaining columns are red-channel probes at x148 and y87 through 339 in steps of 42, then (198,180) and (40,0). Probes can hit text or moving icons and are not opacity values.
