# Screenshots for dev.vilarci.in/work

One folder per project. Each folder feeds one card on `/work`:

| Folder | Card on /work |
|---|---|
| `vilarci-e-split/` | Vilarci E-Split (app) |
| `esplit-website/` | esplit.vilarci.in (website) |
| `dev-website/` | dev.vilarci.in (website) |
| `vilarci-website/` | vilarci.in & seller portal (website) |
| `vilarci-buyer/` | Vilarci app & Bring For Me (app) |
| `vilarci-seller/` | Vilarci Partner, the seller app (app) |
| `vilarci-delivery-partner/` | Delivery partner app (app) |
| `vilarci-study/` | Vilarci Study & Vilarci Teacher (app) |
| `vride/` | Vride (CarsVilla), client project (app) |

## Adding screenshots

1. Put up to **7** screenshots in the project's folder (`.jpg`, `.jpeg`, `.png` or `.webp`).
   Phone screenshots (taller than wide) show as a fan of phones; website screenshots
   (wider than tall) show in a browser frame.
2. Run, from the repo root:

   ```
   python tools/build-work-images.py
   ```

   It writes web copies to `img/work/<folder>/` and the list
   `img/work/manifest.json`. The originals here are never changed.
3. Open `/work`: the card shows them. Swipe left / right or use ‹ › to step through.

**Order:** file-name order by default (start names with `1-`, `2-`, … to choose). Or add
`_order.txt` to the folder, one file name per line in the order to show; only the files listed
there are used, so it's also how to leave a screenshot out. `file name | Caption` sets the
caption. See `vilarci-buyer/_order.txt`.

**Before adding, check every screenshot:** this is a public page. No home addresses, birthdays,
phone numbers, emails, UPI IDs, balances, or other people's details (blur them, or leave the
screenshot out with `_order.txt`). Phone status bars (time, network, battery) are trimmed off
by the script.

A folder with no screenshots keeps its glyph art on the card.
