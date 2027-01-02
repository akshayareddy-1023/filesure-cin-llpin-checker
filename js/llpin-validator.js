/* LLPIN format: three letters, a hyphen, and four digits (AAA-1234). */
function validateLLPIN(input) {
    const normalized = String(input ?? "").trim().toUpperCase();
    const errors = [];

    if (normalized.length !== 8) {
        errors.push(`LLPIN must contain 8 characters including the hyphen; received ${normalized.length}.`);
    }
    if (!/^[A-Z]{3}/.test(normalized)) {
        errors.push("The first three characters of an LLPIN must be letters A–Z.");
    }
    if (normalized.length >= 4 && normalized[3] !== "-") {
        errors.push("Character 4 must be a hyphen (-), for example AAA-1234.");
    }
    if (!/^[0-9]{4}$/.test(normalized.slice(4, 8))) {
        errors.push("Characters 5–8 must be exactly four digits.");
    }

    const valid = /^([A-Z]{3})-([0-9]{4})$/.test(normalized);
    return {
        input: String(input ?? ""),
        normalized,
        type: "LLPIN",
        valid,
        errors,
        warnings: []
    };
}
