<p><img src="assets/app-icon.png" width="128" height="128" alt="Handoff app icon"></p>

<h1>Handoff</h1>

<p>Organize the accounts, documents, contacts and wishes your family would need.<br>
Complete it privately, then export one document you control.</p>

<p>
  <img src="https://img.shields.io/badge/React-61dafb" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-3178c6" alt="TypeScript">
  <img src="https://img.shields.io/badge/Tailwind-38bdf8" alt="Tailwind">
  <img src="https://img.shields.io/badge/Vite-646cff" alt="Vite">
</p>

<p><a href="https://handoff.santiagoalonso.com">Try it live</a></p>

![Handoff's landing page next to its first section, The Basics](assets/social-preview.png)

Handoff walks you through the information an estate attorney would ask for, so the people you leave behind aren't searching drawers and guessing passwords.

- Twelve guided sections, from key contacts and accounts to digital life and personal wishes.
- Your browser saves your answers and creates the document on your device.
- Export a formatted PDF or Markdown file, in English or Spanish.

## How it works

Work through the sections in any order: contacts, financial accounts, insurance, property, digital life, legal documents, debts, business interests, dependents and pets, personal wishes, then sign and finish. Review the result and download it as a PDF or Markdown file. The interface, the review step and the export all follow the language you pick. What each section covers is in [docs/sections.md](docs/sections.md).

## Privacy

The hosted site uses [Vercel Web Analytics](https://vercel.com/docs/analytics/privacy-policy) to count visits and page views. Analytics can include the page URL, referrer, browser and device type. Handoff does not send your answers or document contents to Vercel.

Handoff saves your draft in this browser after your first edit. It does not encrypt the draft. Anyone with access to the same browser profile could read it. If saving fails, retry or download a private copy before leaving.

Downloading a document leaves the draft in place. To delete the draft, reopen Handoff, choose **Start fresh** and confirm. This does not delete files you downloaded.

## Install

Use it at [handoff.santiagoalonso.com](https://handoff.santiagoalonso.com), or run it locally with `npm install` and `npm run dev`. It's React 19 and Vite, with jsPDF loaded only when you export, and tests in Vitest and Playwright.

---

[MIT](LICENSE)

Made by [santiagoalonso.com](https://santiagoalonso.com)
