# Deploy plan: buildathon.builderlab.app

**Status: on hold** until the event date is confirmed. Nothing below has been done yet.

## Hosting

The page has a server route (`/api/register`), so a static Pages build won't work. It runs as one **Cloudflare Worker**, built with the [OpenNext Cloudflare adapter](https://opennext.js.org/cloudflare), with `buildathon.builderlab.app` attached as the Worker's custom domain. Cloudflare creates the DNS record and TLS certificate.

The Worker talks only to the Google Apps Script web app. It uses no other BuilderLab service, storage bucket or tunnel.

## Steps

1. **Adapter.** Add `@opennextjs/cloudflare` and `wrangler`. Write `wrangler.jsonc` by hand (`nodejs_compat`, no R2 or image bindings). Don't run `opennextjs-cloudflare migrate`, which creates an R2 bucket this page doesn't need. Land this, plus the agreed hardening changes, as a reviewed PR.
2. **Google Apps Script.** Use the sheet and script agreed for the event, with a newly generated secret.
3. **Cloudflare access.** Deploy with an API token limited to Workers on the BuilderLab account and the `builderlab.app` zone. Never use a global API key or a personal `wrangler login` session.
4. **Preview.** Deploy to the `workers.dev` URL, pointed at a test sheet. Check the page, a test sign-up, a duplicate sign-up, invalid input and the response headers.
5. **Secrets.** Load them with `wrangler secret put APPS_SCRIPT_URL` and `wrangler secret put APPS_SCRIPT_SECRET`. Secrets never go in the repo, `.env` files, chat or logs.
6. **Go live.** Attach the custom domain, then check:
   - HTTPS works and HTTP redirects to it
   - one real test sign-up reaches the sheet (then remove that row)
   - the response headers are correct
   - `builderlab.app` and other subdomains are unchanged

## Rollback

`wrangler rollback` returns to the previous version. To take the page offline completely, remove the custom domain from the Worker.
