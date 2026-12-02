# API test: dog photos from Dog CEO (Lab 6, Part E)

**Date:** Dec 1, 2026
**API:** [Dog CEO](https://dog.ceo/dog-api/), free, no key. It gives a random photo of a dog breed.
**How it fits Foster Match:** each dog's profile shows a photo of its breed, so a foster can
picture the dog. The caption says it's the breed, not the dog itself.
**Our route:** `GET /api/dog-photo?breed=<breed>`
([app/src/app/api/dog-photo/route.ts](../../app/src/app/api/dog-photo/route.ts)). The browser
only calls our route. Our server calls Dog CEO and sends back only `imageUrl` and `exactBreed`.

## How I tested

1. Ran the app (`npm run dev`), signed in, and opened a dog's profile.
2. Opened DevTools (**Cmd + Option + I**), **Network** tab, then reloaded the page.
3. Typed `dog-photo` in the Network filter box, clicked the `dog-photo?breed=...` request, and
   read its **Status**. This is the request to **our own route**, not to Dog CEO.
4. For each failure, added `?simulate=...` to the profile's address (for example
   `/dogs/<id>?simulate=slow`) and repeated steps 2 and 3. This makes our route call a broken
   address instead of Dog CEO. It only works on my own computer, not on the deployed site.

## Results

| # | Case | How I caused it | Status code in DevTools | What the profile showed |
|---|---|---|---|---|
| 1 | Normal: the photo loads | Opened a dog's profile | 200 OK | A dog photo at the top of the profile |
| 2 | **API down** | `?simulate=down` | 502 | "The dog photo service isn't responding right now. The rest of the profile still works." |
| 3 | **API slow** (time out after 5 seconds) | `?simulate=slow` | 504 (after waiting 5.01 s) | "The dog photo service took too long to answer. The rest of the profile still works." |
| 4 | **Unexpected answer** | `?simulate=unexpected` | 502 Bad Gateway | "The dog photo service sent something we didn't expect. The rest of the profile still works." |

## Notes

<!-- Anything you noticed, for example how long the slow case took to show its message. -->
