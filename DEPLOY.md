# Deploy plan: buildathon.builderlab.app

**Status: on hold** until the event date is confirmed. Nothing below has been done yet.

## Setup

The page already deploys on **Vercel** (project `builder-lab/bl-waitlist`): production from `main`, and a preview for every branch. To go live we only add the custom domain. `builderlab.app` uses Cloudflare for DNS, so the one Cloudflare change is a DNS record. No new hosting, adapters or tokens.

## Steps

1. **Hardening first.** Merge the agreed hardening changes into `main` as a reviewed PR, and check them on that PR's Vercel preview.
2. **Google Apps Script.** Use the sheet and script agreed for the event, with a newly generated secret.
3. **Vercel environment variables.** Set `APPS_SCRIPT_URL` and `APPS_SCRIPT_SECRET` in Project → Settings → Environment Variables. Production must use the real sheet and Preview a test sheet. Secrets never go in the repo, chat or logs.
4. **Add the domain in Vercel.** In Project → Settings → Domains, add `buildathon.builderlab.app` and copy the CNAME target Vercel shows for this project.
5. **Add the DNS record in Cloudflare.** On the `builderlab.app` zone, add `CNAME buildathon` → the target from step 4, with the proxy set to **DNS only** (grey cloud). Vercel can't issue the TLS certificate through Cloudflare's proxy. Don't change any other record.
6. **Verify.** Wait until Vercel shows the domain as Valid, then check:
   - `https://buildathon.builderlab.app` loads with a valid certificate, and HTTP redirects to HTTPS
   - one real test sign-up reaches the sheet (then remove that row)
   - the response headers are correct
   - `builderlab.app` and other subdomains are unchanged

## Rollback

- **Bad release:** promote the previous production deployment (Vercel → Deployments → Promote, or `vercel rollback`).
- **Take the page offline:** delete the `buildathon` CNAME in Cloudflare and remove the domain in Vercel.
