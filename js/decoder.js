/* Decodes information carried by a structurally valid CIN or LLPIN. */
function decodeRegistration(result) {
    if (!result || !result.valid) return null;

    if (result.type === "CIN") {
        const cin = result.normalized;
        const companyCode = cin.slice(12, 15);
        const stateCode = cin.slice(6, 8);
        return {
            entity: "Company",
            registrationNumber: cin,
            listingStatus: cin[0] === "L" ? "Listed" : "Unlisted",
            industryCode: cin.slice(1, 6),
            stateCode,
            state: STATE_CODES[stateCode] || `Unrecognised state code (${stateCode})`,
            incorporationYear: Number(cin.slice(8, 12)),
            companyCode,
            companyType: COMPANY_TYPES[companyCode] || `Unrecognised company-type code (${companyCode})`,
            rocRegistrationNumber: cin.slice(15, 21)
        };
    }

    if (result.type === "LLPIN") {
        const llpin = result.normalized;
        return {
            entity: "Limited Liability Partnership",
            registrationNumber: llpin,
            listingStatus: "Not encoded in LLPIN",
            state: "Not encoded in LLPIN",
            incorporationYear: "Not encoded in LLPIN",
            companyType: "Not applicable — LLP",
            registrationSeries: llpin.slice(0, 3),
            serialNumber: llpin.slice(4, 8)
        };
    }

    return null;
}
