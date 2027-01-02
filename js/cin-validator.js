/*
 * CIN format validation.
 * This checks the structure and recognised code dictionaries only. It does
 * not query MCA records or prove that a company exists or is active.
 */
const STATE_CODES = {
    AN: "Andaman and Nicobar Islands",
    AP: "Andhra Pradesh",
    AR: "Arunachal Pradesh",
    AS: "Assam",
    BR: "Bihar",
    CG: "Chhattisgarh",
    CH: "Chandigarh",
    DD: "Daman and Diu (legacy code)",
    DL: "Delhi",
    DN: "Dadra and Nagar Haveli (legacy code)",
    GA: "Goa",
    GJ: "Gujarat",
    HP: "Himachal Pradesh",
    HR: "Haryana",
    JH: "Jharkhand",
    JK: "Jammu and Kashmir",
    KA: "Karnataka",
    KL: "Kerala",
    LA: "Ladakh",
    LD: "Lakshadweep",
    MH: "Maharashtra",
    ML: "Meghalaya",
    MN: "Manipur",
    MP: "Madhya Pradesh",
    MZ: "Mizoram",
    NL: "Nagaland",
    OD: "Odisha",
    OR: "Odisha (legacy code)",
    PB: "Punjab",
    PY: "Puducherry",
    RJ: "Rajasthan",
    SK: "Sikkim",
    TN: "Tamil Nadu",
    TR: "Tripura",
    TS: "Telangana",
    UK: "Uttarakhand",
    UA: "Uttarakhand (legacy code)",
    UP: "Uttar Pradesh",
    WB: "West Bengal"
};

const COMPANY_TYPES = {
    PLC: "Public limited Indian non-government company",
    PTC: "Private limited Indian non-government company",
    OPC: "One Person Company",
    GOI: "Union Government company",
    SGC: "State Government company",
    FLC: "Public limited foreign company incorporated in India",
    FTC: "Private limited foreign company incorporated in India",
    ULL: "Unlimited liabilities public company",
    ULT: "Unlimited liabilities private company",
    GAP: "Guarantee and association public company",
    GAT: "Guarantee and association private company",
    NPL: "Section 8 / legacy Section 25 not-for-profit company"
};

function validateCIN(input) {
    const cin = String(input ?? "").trim().toUpperCase();
    const errors = [];
    const warnings = [];

    if (cin.length !== 21) {
        errors.push(`CIN must contain exactly 21 characters; received ${cin.length}.`);
    }

    if (!/^[LU]/.test(cin)) {
        errors.push("Character 1 must be L (listed) or U (unlisted).");
    }

    if (!/^[0-9]{5}$/.test(cin.slice(1, 6))) {
        errors.push("Characters 2–6 must be a five-digit industry code.");
    }

    const stateCode = cin.slice(6, 8);
    if (!/^[A-Z]{2}$/.test(stateCode)) {
        errors.push("Characters 7–8 must be a two-letter state or union-territory code.");
    } else if (!Object.prototype.hasOwnProperty.call(STATE_CODES, stateCode)) {
        warnings.push(`State code '${stateCode}' has the right two-letter structure but is not in the built-in state-code dictionary.`);
    }

    const yearText = cin.slice(8, 12);
    if (!/^[0-9]{4}$/.test(yearText)) {
        errors.push("Characters 9–12 must be a four-digit incorporation year.");
    } else {
        const year = Number(yearText);
        const currentYear = new Date().getFullYear();
        if (year < 1850 || year > currentYear) {
            errors.push(`Incorporation year ${year} is outside the supported range (1850–${currentYear}).`);
        }
    }

    const companyCode = cin.slice(12, 15);
    if (!/^[A-Z]{3}$/.test(companyCode)) {
        errors.push("Characters 13–15 must be a three-letter company-type code.");
    } else if (!Object.prototype.hasOwnProperty.call(COMPANY_TYPES, companyCode)) {
        warnings.push(`Company-type code '${companyCode}' has the right three-letter structure but is not in the built-in dictionary.`);
    }

    if (!/^[0-9]{6}$/.test(cin.slice(15, 21))) {
        errors.push("Characters 16–21 must be a six-digit ROC registration number.");
    }

    return {
        input: String(input ?? ""),
        normalized: cin,
        type: "CIN",
        valid: errors.length === 0,
        errors,
        warnings
    };
}
