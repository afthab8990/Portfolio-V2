# Contact form email setup

The contact form on `index.html` sends messages to **afthab.pblc@gmail.com** using [Web3Forms](https://web3forms.com/), a free form-relay service that works with a static site (no backend or SMTP credentials in the browser). The recipient inbox is configured in your Web3Forms dashboard for the access key.

## Access key & `.env`

Your access key is stored in **`.env`**, which is gitignored so it stays out of commits:

```
WEB3FORMS_ACCESS_KEY=<your-key>
CONTACT_EMAIL=afthab.pblc@gmail.com
```

Browsers can't read `.env` directly on a static site, so `npm run config` (`scripts/build-config.js`) generates **`JavaScript/config.js`** from `.env`. That generated file is committed so the static site works as-is when deployed. Web3Forms access keys are public by design (they only allow sending email to your configured inbox), so keeping `config.js` in the repo is safe — `.env` remains the single source of truth locally.

To change the key later:

1. Edit `WEB3FORMS_ACCESS_KEY` in `.env` (or set `WEB3FORMS_ACCESS_KEY=...` in your CI/deploy environment).
2. Run `npm run config` to regenerate `JavaScript/config.js`.
3. Deploy the updated `JavaScript/config.js`.

`.env.example` documents the variable names for a fresh clone.

## What was configured

- `index.html` — form `action="https://api.web3forms.com/submit"`, hidden `access_key` (filled from `config.js` on load), `subject`, `from_name`, `name`, `email`, `message`, and a hidden `botcheck` honeypot checkbox.
- `JavaScript/main.js` — injects the access key, intercepts submit and posts `FormData` to Web3Forms, shows a loading state and success toast, resets the form, and falls back to `mailto:` if the service is unreachable.
- `styles/main.css` — hides the honeypot checkbox and styles the disabled send button.
- `scripts/build-config.js` + `package.json` — `npm run config` builds `JavaScript/config.js` from `.env`.

## Notes

- No one-time activation email is needed; submissions go straight to the inbox tied to the Web3Forms access key.
- Submit from a deployed domain (e.g. GitHub Pages / Netlify) rather than `file://` for reliable delivery and spam checks.
- If the access key is rotated in the Web3Forms dashboard, update `.env` and run `npm run config`.
