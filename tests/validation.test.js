const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = vm.createContext({ Date });
for (const file of ['cin-validator.js', 'llpin-validator.js', 'decoder.js']) {
    const source = fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8');
    vm.runInContext(source, context, { filename: file });
}

test('accepts the CIN example in the task brief', () => {
    assert.equal(context.validateCIN('L17110MH1973PLC019786').valid, true);
});

test('decodes each CIN field into the expected value', () => {
    const decoded = context.decodeRegistration(context.validateCIN('L17110MH1973PLC019786'));
    assert.equal(decoded.entity, 'Company');
    assert.equal(decoded.listingStatus, 'Listed');
    assert.equal(decoded.state, 'Maharashtra');
    assert.equal(decoded.incorporationYear, 1973);
    assert.match(decoded.companyType, /Public limited/);
    assert.equal(decoded.industryCode, '17110');
    assert.equal(decoded.rocRegistrationNumber, '019786');
});

test('accepts lowercase CIN input after normalisation', () => {
    assert.equal(context.validateCIN('l17110mh1973plc019786').valid, true);
});

test('rejects a CIN with the wrong length and explains it', () => {
    const result = context.validateCIN('L17110MH1973PLC01978');
    assert.equal(result.valid, false);
    assert.ok(result.errors.some(message => message.includes('exactly 21 characters')));
});

test('keeps structural validity separate from an unknown state dictionary entry', () => {
    const result = context.validateCIN('L17110XX1973PLC019786');
    assert.equal(result.valid, true);
    assert.ok(result.warnings.some(message => message.includes("State code 'XX'")));
    assert.match(context.decodeRegistration(result).state, /XX/);
});

test('keeps structural validity separate from an unknown company-type dictionary entry', () => {
    const result = context.validateCIN('L17110MH1973XYZ019786');
    assert.equal(result.valid, true);
    assert.ok(result.warnings.some(message => message.includes("Company-type code 'XYZ'")));
    assert.match(context.decodeRegistration(result).companyType, /XYZ/);
});

test('accepts an LLPIN in AAA-1234 format', () => {
    assert.equal(context.validateLLPIN('AAA-1234').valid, true);
});

test('normalises lowercase LLPIN input', () => {
    assert.equal(context.validateLLPIN('aaa-1234').normalized, 'AAA-1234');
});

test('rejects an LLPIN missing the required hyphen', () => {
    const result = context.validateLLPIN('AAA1234');
    assert.equal(result.valid, false);
    assert.ok(result.errors.some(message => message.includes('hyphen')));
});

test('rejects an LLPIN with a non-numeric serial segment', () => {
    const result = context.validateLLPIN('ABC-12X4');
    assert.equal(result.valid, false);
    assert.ok(result.errors.some(message => message.includes('four digits')));
});

test('LLPIN decoding does not invent state, year or listing data', () => {
    const decoded = context.decodeRegistration(context.validateLLPIN('AAA-1234'));
    assert.equal(decoded.entity, 'Limited Liability Partnership');
    assert.equal(decoded.state, 'Not encoded in LLPIN');
    assert.equal(decoded.incorporationYear, 'Not encoded in LLPIN');
    assert.equal(decoded.listingStatus, 'Not encoded in LLPIN');
});
