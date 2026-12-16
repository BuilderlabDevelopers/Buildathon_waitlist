# BuilderLab Buildathon — Sign-up page

Next.js (React) app for Vercel. Each sign-up goes to a server route (`/api/register`), which forwards it to your **Google Apps Script web app**. The script writes a row to a `Buildathon` tab in your sheet. The shared secret stays on the server and never reaches the browser.

## What's inside

- `app/page.tsx`: landing page (hazard-tape marquee, hero, stickers, live countdown)
- `app/components/SignupForm.tsx`: 3-step form, builder-class picker, confetti, "builder pass" ticket
- `app/api/register/route.ts`: validates input, blocks bots (honeypot), calls Apps Script
- `lib/sheets.ts`: Apps Script client
- `apps-script/Code.gs`: **paste this into your sheet's Apps Script.** It's your existing script plus a `buildathon` kind. B2C and B2B work exactly as before.
- `lib/event.ts`: **edit this** for the date, location, tagline and options

## 1. Update the Apps Script

1. Open the sheet → **Extensions → Apps Script**, then replace the code with `apps-script/Code.gs`.
2. Set `SECRET` to a long random string.
3. **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy.** The URL stays the same. Use *Execute as: Me* and *Who has access: Anyone*.
4. The `Buildathon` tab and its header row are created automatically on the first sign-up.

## 2. Run locally

```bash
npm install
cp .env.example .env.local   # set APPS_SCRIPT_URL and APPS_SCRIPT_SECRET
npm run dev
```

## 3. Deploy to Vercel

Import the GitHub repo in Vercel, add `APPS_SCRIPT_URL` and `APPS_SCRIPT_SECRET` as environment variables, then deploy.

## Columns (Buildathon tab)

Email · Timestamp · Full Name · School / Company · Builder Class · Experience · Team Status · Team Name · Skills · T-shirt · Dietary Needs · Idea · Heard From

Email is column A so the script's duplicate check works. The ticket's builder number is the row position.

## Troubleshooting

- **"Apps Script returned non-JSON"** in the Vercel logs means the deployment isn't set to *Anyone*, or the URL isn't the `/exec` one.
- **"unauthorized"** means `APPS_SCRIPT_SECRET` doesn't match `SECRET` in the script.
- **Code changes not showing up** means you edited the script but didn't deploy a *New version*.
