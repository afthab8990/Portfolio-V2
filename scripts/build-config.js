/* Generate JavaScript/config.js from .env (or process.env overrides).
   Run with: npm run config
   The generated file is what the static site loads in the browser; .env stays
   out of git so the key has one local source of truth. */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const envFile = path.join(root, '.env');
const values = {};

if (fs.existsSync(envFile)) {
    for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
        const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/i);
        if (match) values[match[1]] = match[2].replace(/^["']|["']$/g, '');
    }
}

const accessKey = process.env.WEB3FORMS_ACCESS_KEY || values.WEB3FORMS_ACCESS_KEY || '';
const contactEmail = process.env.CONTACT_EMAIL || values.CONTACT_EMAIL || 'afthab.pblc@gmail.com';

if (!accessKey) {
    console.error('WEB3FORMS_ACCESS_KEY not found in .env or environment.');
    process.exit(1);
}

const content = [
    '/* Generated from .env by `npm run config` — do not edit by hand.',
    '   Web3Forms access keys are public by design; .env is the source of truth. */',
    'window.PORTFOLIO_CONFIG = {',
    `    web3formsAccessKey: ${JSON.stringify(accessKey)},`,
    `    contactEmail: ${JSON.stringify(contactEmail)}`,
    '};',
    '',
].join('\r\n');

fs.writeFileSync(path.join(root, 'JavaScript', 'config.js'), content, 'utf8');
console.log('Wrote JavaScript/config.js from .env');
