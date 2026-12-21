# Mechanical keyboard

Build an interactive three-key switch in React and TypeScript. Draw it in SVG with a 1200 × 410 viewBox. Use warm paper, fine charcoal strokes, orange accents, diagonal hatching and a faint perspective grid.

## Construction

Draw a shallow beveled base with screws, three recessed sockets, coiled springs and small indicator lights. Space the key centers 207 units apart. Give each cap a slanted top, a stippled front face and a hatched side. Label them Preview, Prompt and Source with cursor, terminal and code icons.

## Interaction

Start with Prompt selected. Keep every cap at the same resting height. Highlight the selected cap and its indicator in orange. Press down to y = 168 in 55 ms, compress the spring and hold until release. Let a quick tap bottom out for a total of at least 60 ms. Return over 175 ms with a small overshoot. Allow the spring to rise between consecutive taps.

Support mouse, touch, Enter and Space. Provide visible focus and pressed states, cancel safely on blur or pointer exit, and respect reduced motion. Play a short mechanical click with a slightly different pitch per key.

## Props

- `restY` defaults to 125 SVG units. Smaller values raise all three caps.
- `rebound` defaults to 45 ms. It sets the minimum return time before a repeated press.
- `soundEnabled` defaults to true. Use it to mute the click.
- `onSelect(index)` receives the zero-based key index on activation.
