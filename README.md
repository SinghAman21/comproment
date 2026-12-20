# Aristide filmstrip

Run `bun install` and `bun run dev`. Use `bun run lint` and `bun run build` before shipping.

## Replace the samples

- Replace numbered JPEGs in `public/photos`. Their order matches `entries` in `src/projects.ts`. The sample Unsplash photo IDs are in `public/photos/sources.txt`, one per line in order. Each original is available at https://images.unsplash.com/photo-{id}.
- Each entry sets a title (slash for a new line), alt text, horizontal focal fraction, glyph left edges in viewport percentages (skip spaces and slashes), and optional background and title colours. Update the sample metadata and Explore destinations in the mapping below the entries. Most Explore links currently open the photograph.
- Replace the sample identity, availability, About, email and social links in `src/App.tsx` before publishing. The payment screenshots in `src/assets/slice` are unused.

## Interaction check

1. Reload with the pointer outside the row. Check the first slice is centred and the left half empty. Sweep across photos and gaps, then flick the wheel in both directions under a stationary pointer. Check that the wave settles and only the hovered slice stays bright.
2. Drag more than five pixels and release. No project should open. Press End and Home to check both finite ends.
3. Click the fourth slice from the start. Press Escape immediately, then reopen the centred P&H project. Click its right preview to switch to Atelier. Click empty space to close.
4. Press Home and then ArrowRight twelve times. Press Enter. Check Dribbble, the basketball and 13 of 30. Press Escape, ArrowLeft and Enter to verify All Your Days. Resize to phone width and check the metadata and Explore link.
5. Repeat with WebGL disabled and with reduced motion enabled.
