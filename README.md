# FileSure — CIN & LLPIN Checker

A responsive, browser-based bulk checker for Indian Corporate Identity Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs). FileSure validates identifier formats, decodes available information and explains errors through a simple, user-friendly interface.

## Live Application

**Live Website:** https://akshayareddy-1023.github.io/FileSure-CIN-LLPIN-Checker/

**GitHub Repository:** https://github.com/akshayareddy-1023/FileSure-CIN-LLPIN-Checker

## Project Overview

People working with Indian company and LLP registration identifiers need a convenient way to check whether an entered CIN or LLPIN follows the expected structure.

FileSure addresses this need by allowing users to validate multiple identifiers in one batch, understand the information encoded in them and identify formatting errors.

The application runs entirely in the browser and does not require an account, backend server or API key.

## Key Features

### 1. CIN Validation
- Validates the expected 21-character CIN structure.
- Checks the listing indicator, industry code, state code, incorporation year, company-type code and ROC registration number.
- Provides detailed format error messages.

### 2. LLPIN Validation
- Validates the expected `AAA-1234` format.
- Checks alphabetic series, hyphen placement and numeric serial characters.
- Displays the available series and serial information.

### 3. Bulk Checking
- Accepts multiple CINs and LLPINs, one per line.
- Ignores blank lines.
- Processes multiple entries together.
- Normalises lowercase letters to uppercase for validation while retaining the original input in results.

### 4. Identifier Decoding
- Decodes available CIN segments.
- Displays the LLPIN series and serial segment.
- Identifies fields that are not encoded instead of guessing their values.

### 5. Result Management
- Displays validation summaries.
- Detects duplicate entries.
- Provides search functionality.
- Supports validity-based filtering.
- Displays results using pagination.
- Includes a Clear All option.

### 6. CSV Export
- Downloads processed results as a CSV file.
- Includes validation results, errors and warnings.
- Helps users retain and review their checked entries.

### 7. User Interface
- Responsive browser-based interface.
- Clear result presentation.
- User-friendly input and validation messages.
- No login or registration required.

## Application Screenshots

### Homepage

![FileSure Homepage](screenshots/01-homepage.png)

### Successful Validation

![Successful Validation](screenshots/02-successful-validation.png)

### Invalid Validation

![Invalid Validation](screenshots/03-invalid-validation.png)

### CSV Export

![CSV Export](screenshots/04-csv-export.png)

## CIN Structure

A Corporate Identity Number (CIN) follows a 21-character structure.

| Segment | Length | Description |
|---|---:|---|
| 1 | 1 | Listing indicator (L or U) |
| 2–6 | 5 | Industry / NIC code |
| 7–8 | 2 | State or union-territory code |
| 9–12 | 4 | Incorporation year |
| 13–15 | 3 | Company-type / ownership code |
| 16–21 | 6 | ROC registration number |

**Example:**

`L17110MH1973PLC019786`

## LLPIN Structure

The LLPIN format represented in this project is:

`AAA-1234`

| Segment | Description |
|---|---|
| First three characters | Alphabetic series |
| Fourth character | Hyphen |
| Last four characters | Numeric serial segment |

LLPIN does not encode a company's listing status, state or incorporation year. FileSure does not infer these fields.

## Important Scope and Limitations

**FileSure performs structural format validation and decoding only.**

A format-valid CIN or LLPIN does not prove that the identifier exists in the Ministry of Corporate Affairs (MCA) registry.

The application does not verify:
- Actual company or LLP registration.
- Current legal status.
- Whether an entity is active or struck off.
- Official MCA master data.

For authoritative verification, users should consult the Ministry of Corporate Affairs.

Some built-in code dictionaries may contain historical or legacy values. When an unfamiliar state or company-type code is encountered, the application reports a warning and preserves the code rather than automatically treating it as an invalid structure.

## Technology Stack

- **HTML5** — Application structure.
- **CSS3** — Styling and responsive layout.
- **JavaScript** — Validation, decoding and application functionality.
- **Node.js** — Automated test execution.
- **Git and GitHub** — Version control and source-code hosting.
- **GitHub Pages** — Website deployment.

## Project Structure

```text
FileSure-CIN-LLPIN-Checker/
│
├── index.html
├── README.md
├── .gitignore
├── package.json
│
├── css/
│   └── style.css
│
├── js/
│   ├── cin-validator.js
│   ├── llpin-validator.js
│   ├── decoder.js
│   └── main.js
│
├── tests/
│   └── validation.test.js
│
├── screenshots/
│   ├── 01-homepage.png
│   ├── 02-successful-validation.png
│   ├── 03-invalid-validation.png
│   └── 04-csv-export.png
│
└── ai-chats/
    └── README.md
```

## Running the Project Locally

### Prerequisites

- A modern web browser.
- Visual Studio Code (recommended).
- Node.js 18 or later for automated testing.

### Steps

1. Clone or download the GitHub repository.
2. Open the project folder in Visual Studio Code.
3. Open `index.html` in a browser, or use the VS Code Live Server extension.
4. Enter one CIN or LLPIN per line.
5. Select **Check registration numbers** to view the results.

No build process or dependency installation is required to run the website.

## Running Automated Tests

The project includes automated tests for CIN and LLPIN validation and decoding.

Run the test suite using:

```bash
npm test
```

Alternatively:

```bash
node --test tests/validation.test.js
```

### Test Coverage

The automated test