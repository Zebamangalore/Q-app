# My Quran

A private app for memorizing the Quran from scans of your own copy. It works on a phone without internet.

- **Memorize:** read your pages, cover the lines and mark pages as learning or memorized
- **Quran:** read your translation Quran, Arabic and English, and track the pages you read each day
- **Today:** new pages, pages due for revision, and the surahs you recite every day or on a chosen weekday
- **Tajweed:** rules, makharij, sifat, a letter lookup, and your own notes, typed or as pictures
- **More:** progress by surah and juz, fonts, text size and colours, and your pages: add scans, see what is missing, back up and restore

Your scans and progress stay on your phone. They are never part of this repo, and the app is blocked from sending anything to other websites.

## Put it online

1. On github.com, click **+ > New repository**. Name it `my-quran-app`, choose **Public** and click **Create repository**. Free accounts need a public repo for hosting.
2. Click **uploading an existing file**.
3. Open this folder on your computer, select everything inside it and drag it onto the page.
4. When all files are listed, click **Commit changes**.
5. Go to **Settings > Pages**. Under **Branch**, choose **main** and **/ (root)**, then **Save**.
6. Wait a minute or two and refresh. The link looks like `https://YOUR-NAME.github.io/my-quran-app/`.

To update later, open the repo, choose **Add file > Upload files**, drag in the new files and click **Commit changes**. Files with the same name are replaced.

## Install it on an iPhone

1. Open the link in **Safari**.
2. Tap **Share**, then **Add to Home Screen**.
3. Open the app from its icon, and only then add pages. The icon and Safari keep separate storage.

## Add pages

1. Open **More > My pages and backup** and tap **Add memorization pages** or **Add translation pages**.
2. Type the page number of the first scan and choose the PDF or photos.
3. Trim, straighten or lighten if needed, check the page numbers and tap **Save pages**.
4. Make a backup after each batch.

## Change the app

| To change | Edit |
|---|---|
| Page where each surah or juz starts, or the last page | `layout.js` |
| Colours and sizes | `app.css` |
| Screens and tracking | `index.html`, `app.js` |
| Tajweed rules | `tajweed.js` |
| Adding scans | `import.js` |
| Storage and backup | `store.js` |

Then upload the changed files as described above. The phone downloads the change the next time the app opens, and shows it the time after that. If you add a new file, also list it in `sw.js`.

To try it on a computer, run `python3 -m http.server` in this folder and open `http://localhost:8000`.

## Included libraries

- [PDF.js](https://mozilla.github.io/pdf.js/) 4.10.38, Apache 2.0
- Fonts: Figtree, Nunito, Lora and Atkinson Hyperlegible, SIL Open Font License 1.1. License texts are in `LICENSES.txt`.
