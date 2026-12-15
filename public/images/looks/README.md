# Look photos (swap folder)

Each look in `data/editorial/<attr>.json` points at `/images/looks/<attr>-<n>.jpg`.

To use your own shot:
1. Drop the file here (portrait, about 1100 px wide, JPEG).
2. In `data/editorial/<attr>.json`, update that look's `heroImageUrl`, `width`, `height`, `photographerCredit`, `photoSourceUrl`, `photographerUrl`, `license`.
3. Re-check the three hotspot positions (`xPercent` / `yPercent`, 0-100) and their `itemName` / `fabricSpec` against the new photo.
4. Run `npm run build`; the validator checks the file exists and the credit fields are filled.

Current photos are free-licence Pexels images, credited per look.
