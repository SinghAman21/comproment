# Motion Sidebar

Build a compact React folder sidebar using Lucide icons and CSS. Expose no configurable props. The preview uses local state and resets on reload.

## Appearance and interaction

Center a 280px wide panel with 18px padding and 22px corners. Use 14px system text. Use a white panel on a pale gray background with navy text and blue selection.

Start with Library, General (44) and an expanded Folders section. Use Design (12), Reading (8) and Inspiration (24) with green, blue and orange folder icons. Select Reading initially. Align counts to the right.

Give each row a rounded hover surface with a subtle radial highlight following the pointer horizontally. Expand only the background by 3% horizontally and 5% vertically over 210ms. Keep the selected pill visible while hovering other rows. Give the chevron its own circular hover area.

Toggle Folders with a keyboard-accessible button using aria-expanded and aria-controls. Rotate the chevron 180 degrees. Expand the list in flow over 460ms, staggering the row fades. Collapse over 260ms with a quick 105ms fade. Make collapsed content inert. Respect reduced motion throughout.

## Folder guide

Keep the thin neutral connector behind the whole expanded list. Overlay a 2px primary-color line from the top through every row before the active folder. Stop exactly halfway down the active row and curve the tip right toward its icon. Use actual row heights so long names can wrap. Keep the rest of the line neutral, including the creation row. Only the current destination (aria-current="page") determines the fill. Hovering, typing and creating a folder must not change selection. When General is selected, slide the solid blue stroke upward past the clipped top edge over 200ms with cubic-bezier(.4,0,.7,1). Keep its opacity and curve intact until completely hidden.

Space the folder rows 4px apart with 44px minimum hit areas. Leave 8px between the curved connector tip and the resting pill, including the final dotted field. Align icons 10px inside each row and leave 10px from icon to text. Count the dotted field’s 2px border as part of its inset. Keep icons and labels still as the tick appears.

Animate the blue connector as a single continuous stroke with a fixed top and a rounded moving tip. For a folder change, begin at the currently displayed height. Over 410ms, pull back opposite the travel direction by 9% of the distance, capped at 4px, easing out through 16% of the duration. Reverse smoothly and glide to 75% of that pullback distance past the destination by 72% using cubic-bezier(.32,0,.18,1). Ease back to the exact row center by 100% and stop. Mirror the motion for upward travel. Clamp height at zero. Keep the stroke width and bend radius constant. Do not move the labels. A rapid second selection interrupts from the visible tip. Snap into place on initial load, resize and reduced motion.

### Inline folder creation

Show a 44px-high rounded field with a 2px dotted border as the last item. Use the existing 17px outline folder icon, “New folder” placeholder and an accessible “Folder name” label.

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

Submit by click or Enter. Trim the name and limit it to 64 characters. Reject duplicates case-insensitively, including General. Keep the draft and announce the error. On success, expand a new zero-count row above the field over 300ms, preserve selection and clear the focused field.

### Folder interaction checks

- Type a space, then a letter. Verify the check appears only after the letter and the input width stays constant.
- Clear the input and type again 50ms later. The exit should reverse smoothly without a flash.
- Try both Enter and click. Test a duplicate name. Confirm only one row appears for each folder.
- Switch between the first and last folders during motion. Verify the connector lands at the active row’s center, including when a label wraps.
- Repeat with reduced motion enabled.
