# Pixelupsy

Official link hub for Pixelupsy. GitHub Pages serves this folder from the `main` branch. There is no build step.

Open the hub from each bio so traffic stays measurable:

- YouTube: `https://pixelupsy.github.io/?src=yt`
- Facebook: `https://pixelupsy.github.io/?src=fb`

`app.js` reads `src` and adds `utm_source`, `utm_medium=linkhub`, and `utm_campaign` to outgoing channel and video links. Unknown or missing `src` values are recorded as `utm_source=direct`.

## Edit links

Change `links.json`. The page loads it on each visit.

Keep the `DEFAULT_LINKS` object in `app.js` identical to `links.json`. That copy is used when `links.json` cannot be fetched.

### Fields

- `brand`, `badge`, `summary`, `description`, `email`, `shareText`
- `channels[]`: `id` (`youtube` or `facebook`), `label`, `handle`, `url`, `campaign`
- `videos[]`: `title`, `url`, `youtubeId` (11-character YouTube id), `campaign`
- `pillars[]`: `title`, `hindi`, `text`

Thumbnails are loaded from `https://i.ytimg.com/vi/<youtubeId>/hqdefault.jpg`.

`campaign` becomes `utm_campaign` (lowercase, hyphenated). Example from a YouTube bio tap:

`https://www.facebook.com/Pixelupsy?utm_source=youtube&utm_medium=linkhub&utm_campaign=facebook`

## Publish

In the repository settings, set Pages to deploy from the `main` branch, `/` (root). `.nojekyll` is included so Pages serves the files as they are.

The canonical URL in `index.html` is `https://pixelupsy.github.io/`. Update it if you attach a custom domain.

Contact: pixelupsy@gmail.com
