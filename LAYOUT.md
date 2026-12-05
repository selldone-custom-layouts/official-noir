# Noir Studio — release notes

**Noir Studio** (package `webino-noir`) is a Layout of the Selldone shop **Webino** (xapi `webino-qIxL08p0`), built for **agency.selldone.shop**. It is a skin of the Layout base (see [`BASE.md`](BASE.md)): everything that makes it this Layout is `skins/noir/skin.json` and `skins/noir/photos/`; the code, the flows and the checks are the base's.

## Setup

| Area | What is set |
| --- | --- |
| Repo | `noir-layout`, branch `main`; remote `upstream` (selldone/storefront, fetch only, push disabled); `origin` = `selldone-custom-layouts/official-noir` once published (`scripts/publish-github.sh`) |
| Names | `manifest.json` and `selldone-layout.json` from the skin (`package` is permanent after the first upload; the `description` must be right on the FIRST upload, Selldone keeps it) |
| Dev server | port **9312**, shop `webino-qIxL08p0` (`.env`); `npm run serve` (launch entry `noir-layout`) |
| Skin | Lime, Violet, Cyan, Orange, Ice (brand `lime`), Space Grotesk over Space Grotesk, radius 14 / 8 px, basket word "cart" |
| Layout id | (after the first upload) |

## Home

1. **hero** (split): The shop's name and line on the left; the counter photo bleeding to the right edge of the frame, a framed inset across the seam with the best seller, the three most-ordered collections set large on the photo's dark corner (from Pralino).
2. **journal** (photo, tint band): The four newest posts beside a tall photo with the big word 'Journal' (from Pralino; best last).

## Photos

| Slot | File | Size | In the build |
| --- | --- | --- | --- |
| band | `skins/noir/photos/band.webp` | 2400 × 1100 | no: the designed fallback shows |
| studio | `skins/noir/photos/studio.webp` | 2400 × 1000 | no: the designed fallback shows |
| contact | `skins/noir/photos/contact.webp` | 1200 × 900 | no: the designed fallback shows |
| empty | `skins/noir/photos/empty.webp` | 1200 × 900 | no: the designed fallback shows |
| work-1 | `skins/noir/photos/work-1.webp` | 1200 × 900 | no: the designed fallback shows |
| work-2 | `skins/noir/photos/work-2.webp` | 1200 × 900 | no: the designed fallback shows |
| work-3 | `skins/noir/photos/work-3.webp` | 1200 × 900 | no: the designed fallback shows |
| work-4 | `skins/noir/photos/work-4.webp` | 1200 × 900 | no: the designed fallback shows |
| each collection | `skins/noir/photos/col-<slug of its title>.webp` | 1200 × 900 | 0 file(s); a collection without one shows its best sellers on a plate |

## Checks

<!-- CHECKS:START -->
(none yet)
<!-- CHECKS:END -->

## Releases

| Version | Date | Layout | Deploy | What |
| --- | --- | --- | --- | --- |
| 1.0.14 | 5 Dec 2026 | 61 | 933 (js_match, css_match) | phone cart: the line total no longer runs past the card (the third column takes the wider of the total and the remove button); pinned on agency.selldone.shop (1296), official catalog entry 28 now 1.0.14 |
