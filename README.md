# FileSure — CIN & LLPIN Checker

A responsive, browser-based bulk checker for Indian Corporate Identity Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs). Paste one identifier per line to validate its structure and decode the information encoded in it.

## Problem this project addresses

People working with Indian company and LLP identifiers need a quick way to check whether an entered identifier follows the expected format and understand the fields encoded in it. This tool processes multiple entries in one batch and explains validation errors rather than returning only a pass/fail result.

## Features

- Accepts multiple CINs and LLPINs, one per line.
- Ignores blank lines in the input.
- Normalises lowercase letters to uppercase for checking while retaining the original input in results.
- Validates the expected CIN structure (21 characters).
- Decodes CIN listing indicator, industry code, state/UT code, incorporation year, company-type code and ROC registration number.
- Validates LLPIN in `AAA-1234` format and displays its series and serial segment.
- Explains format errors by field/character position.
- Detects duplicate entries without silently removing them.
- Provides result summaries, search, validity filtering and pagination.
- Exports the processed batch, including errors and warnings, to CSV.
- Runs entirely in the browser; no account, backend or API key is required.

## Important scope and limitations

**This application performs structural format validation and decoding only.** A format-valid CIN or LLPIN is not proof that the identifier exists in the Ministry of Corporate Affairs (MCA) registry, and this tool does not confirm whether an entity is currently active, struck off or otherwise in a particular legal status. Those checks require authoritative MCA master-data verification.

Some code dictionaries can contain historical/legacy values and may need maintenance as official conventions change. If a state or company-type code has the expected character structure but is not in the built-in dictionary, the application reports a warning and preserves the unknown code. It does not treat an unfamiliar dictionary value alone as proof that the identifier's structure is invalid.

LLPIN does not encode a company's listing status, state or incorporation year. The application therefore labels these fields as not encoded/not applicable instead of guessing them.

## Project structure

```text
filesure-cin-llpin-checker/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── cin-validator.js
│   ├── llpin-validator.js
│   ├── decoder.js
│   └── main.js
├── tests/
│   └── validation.test.js
├── ai-chats/
│   └── README.md
├── .gitignore
├── package.json
└── README.md
```

## Run locally

1. Download or clone this repository.
2. Open `index.html` in a modern browser, or use a local static server such as the VS Code Live Server extension.
3. Paste one CIN or LLPIN per line and select **Check registration numbers**.

No build step or dependency installation is required to run the website.

## Run automated tests

Requires Node.js 18 or later.

```bash
npm test
```

Or run the test file directly:

```bash
node --test tests/validation.test.js
```

The current automated suite covers the example CIN in the task brief, CIN field decoding, lowercase normalisation, incorrect CIN length, unknown state/company-type dictionary codes, LLPIN format, lowercase LLPIN normalisation, missing hyphen, non-numeric serial characters and the LLPIN fields that are not encoded.

## Deploy using GitHub Pages

1. Push the complete project contents to a **public** GitHub repository, keeping `index.html` at the repository root.
2. Open the repository's **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then save.
5. Wait for GitHub Pages to publish the site.
6. Open the published URL in a private/incognito browser window and test it without signing in.

## CIN structure represented by the decoder

| Segment | Length | Meaning |
|---|---:|---|
| 1 | 1 | Listing indicator (`L` or `U`) |
| 2–6 | 5 | Industry / NIC code |
| 7–8 | 2 | State or union-territory code |
| 9–12 | 4 | Incorporation year |
| 13–15 | 3 | Company-type / ownership code |
| 16–21 | 6 | ROC registration number |

Example from the task brief: `L17110MH1973PLC019786`.

## LLPIN structure represented by the validator

The task brief's example format is `AAA-1234`: three alphabetic characters, a hyphen and four digits. The LLPIN decoder displays the series and serial segment only; it does not infer fields that are not encoded in the identifier.

## Reference material for format research

The following official/public reference pages were used as starting points for researching the identifier formats and CIN segments. Re-check the current MCA guidance before relying on the result for legal or compliance decisions.

- Ministry of Corporate Affairs (MCA), Find LLPIN: https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-llpin.html
- Ministry of Corporate Affairs (MCA), Find CIN: https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/findCinFinalSingleCom.html
- Ministry of Statistics and Programme Implementation (MoSPI), instruction document: https://mospi.gov.in/sites/default/files/publication_reports/Instruction.pdf
- Directorate of Economics & Statistics, Delhi, Annual Survey of Industries instruction manual: https://des.delhi.gov.in/sites/default/files/DES/generic_multiple_files/asi_instruction_manual_1.pdf
- MCA Central Data Management Facility metadata: https://www.mcacdm.nic.in/docs/metadata.pdf

## AI conversation records required by the hackathon

The organisers require the **complete, unedited AI conversations** used during this project. The `ai-chats/README.md` file explains where to place your real Markdown exports. This repository package intentionally does not contain fabricated or reconstructed chat transcripts. Add the original exports from the AI tools you actually used before submission, and provide the requested share links in the submission form.
