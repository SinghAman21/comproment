# Comproment

The landing page lives at `/`. Visit `/comproments` for the component library. The build includes an HTML entry for each route so direct links work on static hosts.

A React component library with interactive demos, generation prompts and standalone ZIP downloads. Run `bun install` and `bun run dev` from the project root. Building the library requires Python 3.9+ for the standard-library ZIP packager. Check changes with `bun run lint` and `bun run build`. Serve the resulting `dist` at the root of your site.

## Add a component

1. Add `src/registry/<id>/App.tsx` with a default export, local imports, supporting files and `prompt.md`. The folder becomes the download's entire source directory. Keep credentials, private data and unrelated files outside it.
2. Add an entry in `src/registry/catalog.json`. List dependencies other than React and React DOM using keys from the root package.json. Add any public assets to the packaging step in `scripts/package.py`. Add a muted looping MP4 and a WebP poster in `public/previews/`, both named after the component ID.
3. Open `/comproments?preview=<id>` to check the isolated demo. Restart the dev server or run `python3 scripts/package.py` to refresh downloads after edits. Production builds always regenerate them.
4. Check the catalog on desktop and mobile. Try search, filters, saving and reloading. Open each live demo and compare the clipboard text to its expanded prompt. Extract each ZIP in a fresh folder, install its dependencies, and run its build.

The catalog uses a local registry inspired by the [shadcn registry guide](https://ui.shadcn.com/docs/registry/getting-started). Each preview loads its own component in an iframe. Bookmarks and theme are stored in the browser. Clipboard access requires localhost or HTTPS. The document button in an expanded card supports manual copying.

## Avefold components

The hanging ID and interactive dot grid come from the Avefold assignment. Edit the sample contact details in `src/registry/hanging-id/profile.ts`. Its fonts ship with the OFL license. Confirm permission to distribute the Avefold mark and demo photos before publishing. The reference videos are excluded.

## Filmstrip carousel

### Replace the samples

- Replace numbered JPEGs in `public/photos`. Their order matches `entries` in `src/registry/filmstrip/projects.ts`. The sample Unsplash photo IDs are in `public/photos/sources.txt`, one per line in order. Each original is available at https://images.unsplash.com/photo-{id}.
- Each entry sets a title (slash for a new line), alt text, horizontal focal fraction, glyph left edges in viewport percentages (skip spaces and slashes), and optional background and title colours. Update the sample metadata and Explore destinations in the mapping below the entries. Most Explore links currently open the photograph.
- Replace the sample identity, availability, About, email and social links in `src/registry/filmstrip/App.tsx` before publishing. The payment screenshots in `src/assets/slice` are unused.

### Interaction check

1. Reload with the pointer outside the row. Check the first slice is centred and the left half empty. Sweep across photos and gaps, then flick the wheel in both directions under a stationary pointer. Check that the wave settles and only the hovered slice stays bright.
2. Drag more than five pixels and release. No project should open. Press End and Home to check both finite ends.
3. Click the fourth slice from the start. Press Escape immediately, then reopen the centred P&H project. Click its right preview to switch to Atelier. Click empty space to close.
4. Press Home and then ArrowRight twelve times. Press Enter. Check Dribbble, the basketball and 13 of 30. Press Escape, ArrowLeft and Enter to verify All Your Days. Resize to phone width and check the metadata and Explore link.
5. Repeat with WebGL disabled and with reduced motion enabled.
