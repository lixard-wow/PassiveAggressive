# PassiveAggressive

Static site at https://passiveaggressive.us/. GitHub Pages publishes the root of `master`.

- `index.html`, `404.html`, `style.css`, `app.js`: the site.
- `lines.js`: every joke. Each situation has trigger words and three levels of lines. `DAILY` is the note of the day.
- `quiz.html`, `quiz.js`: the quiz questions. Scores map to `VERDICTS` in `awards.js`.
- `certificates.html`, `certificates.js`: the certificate maker. Awards are in `awards.js`.
- `draw.js`: canvas drawing and saving shared by the note and certificate makers.
- `note.html`, `note.js`, `links.js`: notes and certificates sent as a link. The message is packed into the part after `#`, so it is never sent to the server. Keep Analytics off `note.html` so the message stays private.
- `share.png`, `share-note.png`: the pictures shown when the site is linked.

## Guides

The WoW guides (`guides.html`, `mplus-*`, `raid-*`, `forever*`) still work at their old addresses but are not linked from the front page. They use `styles.css`, `script.js` and `nav.js`.
Forever pages are generated: edit `_forever/data/`, then run `python _forever/build.py`.

## The old guild site

The complete guild site, with its Cloudflare Worker source and tests, is on the `guild-site` branch and the `guild-site-2026-12-31` tag. Do not delete either.
The Worker (`pa-proxy`) is still deployed. The old guild pages here only redirect to the front page.

To bring it back, from `master`:

```sh
git rm -r -q .
git checkout guild-site -- .
git commit -m "Bring back the guild site"
git push
```
