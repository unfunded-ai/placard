<p align="center"><img src="docs/hero-sheet.webp" alt="A sheet of Placard wall labels with QR codes" width="560"></p>

<h1 align="center">Placard</h1>

<p align="center"><b>Wall labels for artists, with a QR code. A visitor scans the label and lands on the work, on your own website.</b></p>

<p align="center"><a href="https://unfunded.ai/placard/"><b>unfunded.ai/placard</b></a> · Use it now, nothing to install · Any web browser</p>

---

The night before an open studio is not the time to fight a word processor over twenty labels that refuse to line up.

**Placard makes them all at once.** Type each work once: title, year, medium, size and price. Paste the address of the work's page on your website, and its label gets a QR code. A visitor points a phone at it and lands on that work, ready to look closer, ask about it or buy it.

Nothing is uploaded. Everything happens in your own browser.

## What it does

- **A QR code on every label.** Each one opens that work's page, or your website if the work has no page of its own.
- **The gallery layout.** Your name, the title, year, medium and size, and the price at the bottom. Straight, quiet and clear.
- **Ready for label sheets.** 2 × 4 inch labels, ten to a sheet (Avery 5163), or 3 × 5 inch cards, three to a sheet (Avery 5388). On plain paper or A4, with cut marks.
- **The red dot.** Sold on opening night? Mark the work Sold and print one new label, with the red dot every artist hopes for.
- **A price list for your table.** One row per work, with a small picture, in the same PDF.
- **Keep an editable copy.** Choose **Save a Placard file** before leaving or refreshing. Next time, choose **Open a saved file** to change a price or add a work.

## Use it

At [unfunded.ai/placard](https://unfunded.ai/placard/), or from this folder: download it (green **Code** button, then **Download ZIP**), unzip, and double-click `index.html`. It works offline.

Step by step: [unfunded.ai/placard/setup](https://unfunded.ai/placard/setup/).

Choose **Print now** to open the print window or **Download the PDF** to keep a printable copy. Print at **100%** (Actual size).

Use **Finish and clear** to remove your show from this tab. Placard starts fresh when you leave or refresh. It does not open older browser drafts. Your downloaded files stay on your device. Keep the Placard file private because it contains your works, photos and prices.

## What is here

`index.html` is the label maker on its own. `placard.js` lays out the labels and the price list, `placard-app.js` is the form and the preview, and `print.js` prepares the sheets for the print window. The PDF is made with [jsPDF](https://github.com/parallax/jsPDF) (MIT), the QR codes with [QR Code Generator](https://github.com/kazuhikoarase/qrcode-generator) by Kazuhiko Arase (MIT, see `licenses/qrcode-generator-MIT.txt`). The sample pictures in `samples/` show a made-up artist and were made with AI. QR Code is a registered trademark of DENSO WAVE INCORPORATED.

On unfunded.ai itself, Cloudflare counts page views, without cookies, and opening Placard, making a PDF and printing each ask for one empty address (`/opened/placard`, `/count/placard-pdf`, `/count/placard-print`), so they can be counted. Nothing you typed is in it. A copy anywhere else does neither. How unfunded.ai counts: [Privacy](https://unfunded.ai/license/#privacy).

---

<p align="center"><a href="https://unfunded.ai/placard/"><b>unfunded.ai/placard</b></a> · <a href="https://unfunded.ai/apps/">All the apps</a> · <a href="https://unfunded.ai/journal/">Journal</a> · <a href="LICENSE">License</a></p>

<p align="center">Free for artists (PolyForm Noncommercial 1.0.0, with one added permission): use it to show and sell your own work; read it, change it, share it, just don't sell the app.<br>Made at <a href="https://unfunded.ai"><b>unfunded.ai</b></a>. Real software by one person. AI writes the code: <a href="https://unfunded.ai/about/">how it is made</a>.</p>
