const registrationInput = document.getElementById("registrationInput");
const lineCount = document.getElementById("lineCount");
const clearButton = document.getElementById("clearButton");
const sampleButton = document.getElementById("sampleButton");
const checkButton = document.getElementById("checkButton");
const inputMessage = document.getElementById("inputMessage");
const resultsSection = document.getElementById("resultsSection");
const summary = document.getElementById("summary");
const resultsContainer = document.getElementById("results");
const exportButton = document.getElementById("exportButton");
const resultSearch = document.getElementById("resultSearch");
const resultFilter = document.getElementById("resultFilter");
const resultCount = document.getElementById("resultCount");
const pagination = document.getElementById("pagination");
const previousPageButton = document.getElementById("previousPage");
const nextPageButton = document.getElementById("nextPage");
const pageLabel = document.getElementById("pageLabel");

const MAX_ENTRIES = 5000;
const PAGE_SIZE = 5;
let currentPage = 1;
let processedResults = [];

function getEntries() {
    return registrationInput.value
        .split(/\r?\n/)
        .map(item => item.trim())
        .filter(Boolean);
}

function updateEntryCount() {
    const count = getEntries().length;
    lineCount.textContent = `${count.toLocaleString()} ${count === 1 ? "entry" : "entries"}`;
    inputMessage.textContent = "";
    inputMessage.className = "input-message";
}

function identifyType(input) {
    const value = String(input ?? "").trim().toUpperCase();
    if (value.startsWith("L") || value.startsWith("U") || value.length === 21) return "CIN";
    // Recognise malformed LLPIN attempts too, so users receive field-level guidance.
    if (/^[A-Z]{3}(?:-|[0-9]|$)/.test(value)) return "LLPIN";
    return "UNKNOWN";
}

function processEntry(input, duplicate = false) {
    const type = identifyType(input);
    let result;

    if (type === "CIN") result = validateCIN(input);
    else if (type === "LLPIN") result = validateLLPIN(input);
    else {
        result = {
            input,
            normalized: String(input).trim(),
            type: "UNKNOWN",
            valid: false,
            errors: ["Could not identify this as a CIN or LLPIN. Enter a 21-character CIN or an LLPIN in AAA-1234 format."],
            warnings: []
        };
    }

    if (duplicate) result.warnings.push("Duplicate entry: this identifier appeared earlier in the batch.");
    return { result, decoded: decodeRegistration(result), duplicate };
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = String(text);
    return element;
}

function showSummary() {
    summary.replaceChildren();
    const total = processedResults.length;
    const valid = processedResults.filter(item => item.result.valid).length;
    const invalid = total - valid;
    [
        ["Total entries", total],
        ["Format valid", valid],
        ["Invalid", invalid]
    ].forEach(([label, value]) => {
        const card = createElement("div", "summary-card");
        card.append(createElement("span", "summary-label", label), createElement("strong", "summary-value", value.toLocaleString()));
        summary.appendChild(card);
    });
}

function renderResult(item) {
    const { result, decoded, duplicate } = item;
    const card = createElement("article", "result-card");
    card.dataset.valid = String(result.valid);
    card.dataset.type = result.type;
    card.dataset.search = `${result.input} ${result.type} ${decoded?.entity ?? ""} ${decoded?.state ?? ""}`.toLowerCase();

    const heading = createElement("div", "result-heading");
    const identifier = createElement("strong", "result-number", result.input);
    const status = createElement("span", result.valid ? "status valid" : "status invalid", result.valid ? "Format valid" : "Invalid format");
    heading.append(identifier, status);
    card.appendChild(heading);

    const entity = decoded?.entity ?? (result.type === "UNKNOWN" ? "Unrecognised identifier" : result.type);
    card.appendChild(createElement("p", "entity-label", entity));

    if (decoded) {
        const fields = [
            ["Entity type", decoded.entity],
            ["Listing status", decoded.listingStatus],
            ["State", decoded.state],
            ["Incorporation year", decoded.incorporationYear],
            ["Company type", decoded.companyType]
        ];
        if (result.type === "CIN") {
            fields.push(["Industry code", decoded.industryCode], ["State code", decoded.stateCode], ["ROC registration number", decoded.rocRegistrationNumber]);
        } else {
            fields.push(["Registration series", decoded.registrationSeries], ["Serial number", decoded.serialNumber]);
        }
        const details = createElement("div", "details-grid");
        fields.forEach(([label, value]) => {
            const field = createElement("div", "detail-item");
            field.append(createElement("span", "detail-label", label), createElement("strong", "detail-value", value));
            details.appendChild(field);
        });
        card.appendChild(details);
    }

    if (result.errors.length) {
        const box = createElement("div", "error-box");
        box.appendChild(createElement("strong", "", "What needs correction?"));
        const list = createElement("ul");
        result.errors.forEach(error => list.appendChild(createElement("li", "", error)));
        box.appendChild(list);
        card.appendChild(box);
    }

    if (result.warnings.length || duplicate) {
        const box = createElement("div", "warning-box");
        box.appendChild(createElement("strong", "", "Additional information"));
        const list = createElement("ul");
        result.warnings.forEach(warning => list.appendChild(createElement("li", "", warning)));
        box.appendChild(list);
        card.appendChild(box);
    }
    return card;
}

function getFilteredResults() {
    const query = resultSearch.value.trim().toLowerCase();
    const filter = resultFilter.value;
    return processedResults.filter(item => {
        const { result, decoded } = item;
        const haystack = `${result.input} ${result.type} ${decoded?.entity ?? ""} ${decoded?.state ?? ""}`.toLowerCase();
        const matchesQuery = !query || haystack.includes(query);
        const matchesFilter = filter === "all" || (filter === "valid" && result.valid) || (filter === "invalid" && !result.valid);
        return matchesQuery && matchesFilter;
    });
}

function renderResults() {
    const filtered = getFilteredResults();
    const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    currentPage = Math.min(currentPage, pageCount);
    const start = (currentPage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(start, start + PAGE_SIZE);
    const fragment = document.createDocumentFragment();
    pageItems.forEach(item => fragment.appendChild(renderResult(item)));
    resultsContainer.replaceChildren(fragment);

    resultCount.textContent = `Showing ${filtered.length ? start + 1 : 0}–${Math.min(start + PAGE_SIZE, filtered.length)} of ${filtered.length.toLocaleString()} matching results (${processedResults.length.toLocaleString()} total)`;
    pagination.hidden = filtered.length <= PAGE_SIZE;
    pageLabel.textContent = `Page ${currentPage} of ${pageCount}`;
    previousPageButton.disabled = currentPage <= 1;
    nextPageButton.disabled = currentPage >= pageCount;
    if (filtered.length === 0) resultsContainer.appendChild(createElement("p", "empty-results", "No results match your search or filter."));
}

function showInputError(message) {
    inputMessage.textContent = message;
    inputMessage.className = "input-message error-text";
    registrationInput.focus();
}

function checkRegistrations() {
    const entries = getEntries();
    if (!entries.length) {
        resultsSection.hidden = true;
        showInputError("Enter at least one CIN or LLPIN to begin.");
        return;
    }
    if (entries.length > MAX_ENTRIES) {
        showInputError(`You entered ${entries.length.toLocaleString()} entries. The maximum batch size is ${MAX_ENTRIES.toLocaleString()}.`);
        return;
    }

    const seen = new Set();
    processedResults = entries.map(input => {
        const key = input.trim().toUpperCase();
        const duplicate = seen.has(key);
        seen.add(key);
        return processEntry(input, duplicate);
    });

    showSummary();
    resultSearch.value = "";
    resultFilter.value = "all";
    currentPage = 1;
    renderResults();
    resultsSection.hidden = false;
    exportButton.disabled = false;
    resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function csvCell(value) {
    let text = String(value ?? "");
    // Prevent spreadsheet formula execution when users export arbitrary invalid input.
    if (/^[=+@\-]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
}

function exportResultsToCSV() {
    if (!processedResults.length) return;
    const rows = [[
        "Input", "Normalised identifier", "Identifier type", "Format status", "Entity type",
        "Listing status", "State", "Incorporation year", "Company type", "Industry code",
        "State code", "ROC registration number", "LLPIN series", "LLPIN serial number", "Errors", "Warnings"
    ]];

    processedResults.forEach(({ result, decoded }) => rows.push([
        result.input, result.normalized, result.type, result.valid ? "Format valid" : "Invalid",
        decoded?.entity ?? "", decoded?.listingStatus ?? "", decoded?.state ?? "",
        decoded?.incorporationYear ?? "", decoded?.companyType ?? "", decoded?.industryCode ?? "",
        decoded?.stateCode ?? "", decoded?.rocRegistrationNumber ?? "", decoded?.registrationSeries ?? "",
        decoded?.serialNumber ?? "", result.errors.join(" | "), result.warnings.join(" | ")
    ]));

    const csv = "\uFEFF" + rows.map(row => row.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = createElement("a");
    link.href = url;
    link.download = "filesure-cin-llpin-check-results.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

registrationInput.addEventListener("input", updateEntryCount);
clearButton.addEventListener("click", () => {
    registrationInput.value = "";
    processedResults = [];
    summary.replaceChildren();
    resultsContainer.replaceChildren();
    resultsSection.hidden = true;
    pagination.hidden = true;
    exportButton.disabled = true;
    updateEntryCount();
    registrationInput.focus();
});
sampleButton.addEventListener("click", () => {
    registrationInput.value = "L17110MH1973PLC019786\nAAA-1234\nL17110MH1973PLC01978X\nABC-12X4";
    updateEntryCount();
    registrationInput.focus();
});
checkButton.addEventListener("click", checkRegistrations);
exportButton.addEventListener("click", exportResultsToCSV);
resultSearch.addEventListener("input", () => { currentPage = 1; renderResults(); });
resultFilter.addEventListener("change", () => { currentPage = 1; renderResults(); });
previousPageButton.addEventListener("click", () => { if (currentPage > 1) { currentPage--; renderResults(); } });
nextPageButton.addEventListener("click", () => { currentPage++; renderResults(); });
updateEntryCount();
