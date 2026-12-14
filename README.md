# Sideby landing page

Scroll-driven 3D tour of a neighbourhood (three.js), Sid chat examples, and a contact form. Vite + React 19 + Tailwind 4.

## Run

```sh
pnpm install
pnpm dev        # http://localhost:8443
pnpm build      # outputs dist/ (static, host anywhere)
```

## AWS release

Open feature PRs against `dev`. The `Landing page` workflow runs CI on PRs and deploys the checked revision on pushes to `dev` and `main`. Promote a verified dev build through a reviewed `dev` → `main` PR. A production environment reviewer, if configured, must approve the release job. Use `gh workflow run aws.yml --ref main` only to redeploy current production.

| Branch | GitHub environment / SST stage | `SITE_DOMAIN` |
| --- | --- | --- |
| `dev` | `dev` | `welcome-dev.sideby.community` |
| `main` | `prod` | `welcome.sideby.community` |

Protect both branches with required PR reviews and the `check` status. Restrict each GitHub environment to its branch. Set environment variables `AWS_REGION` (`eu-central-1`), `SITE_DOMAIN`, `CERTIFICATE_ARN` (issued in `us-east-1`) and `DEPLOY_ROLE_ARN` (role `sideby-site-github-actions-<stage>`). Trust only this repository's matching environment via OIDC. Keep production approval until branch protections enforce review. Central DNS access belongs to the operator, not the workflow.

For the first release, verify the workflow's direct HTTPS checks before adding traffic records. In the central hosted zone, point only the landing hostname's A alias (and AAAA if IPv6 is enabled) to the distribution in the release summary. Verify `/` and `/privacy/` over public DNS, then retire the legacy Pages configuration. Keep the ACM validation CNAME for renewal. For rollback, revert through `dev` and promote the reviewed revert to `main`.

The central DNS alias persists across normal releases. If SST replaces the distribution, the DNS operator must update the alias to the new target. Each release compares the homepage and privacy page from the public hostname against the deployed distribution; a missing DNS record or a content mismatch fails the release check.

### Contact settings

The landing site is static. Deploy the main application backend first. Set `VITE_CONTACT_ENDPOINT` from that stage’s `contactEndpoint` output and `VITE_APP_ORIGIN` to its canonical application origin. These are public build settings. Never supply an inbox address. A local build without an endpoint shows the unavailable state.

Verify the signed-out form from the welcome origin, then check inbox receipt and Reply-To. A 202 means the mail provider accepted the send. The optional “Try Sideby” link uses ordinary onboarding and carries no enquiry data. For rollback, restore the previous verified static artifact first; keep the API and recipient parameter until the client rollback is confirmed. Review the SST diff before releasing: the existing static distribution and its alias must remain in place. Retire legacy hosting or permissions separately after acceptance.

## Landing page languages

The URL selects the language: `/` (English), `/es/` (Spanish), `/ca/` (Catalan),
`/fr/` (French) and `/de/` (German). Vite shares one HTML template and the same
assets across languages. `SITE_DOMAIN` supplies
the origin for canonical and alternate links on deployed builds. The header uses
ordinary navigation; switching language reloads the tour and resets unsent form data.
Legal documents remain in English.

To add a language, translate a copy of `src/locales/en.json` and register it in
`src/locales/index.ts` with its language code and native name. Add the new URL to
`public/sitemap.xml`. Preserve keys,
`{{email}}` and `<policy>` markup. Topic keys are API values; translate only their
labels. Run `pnpm test`, `pnpm typecheck` and `pnpm build`, then preview the new URL.

## Structure

- `src/content.ts`: scene geometry and chat structure; `src/locales/`: translated copy
- `src/world/`: the 3D world (`art.ts` models, `bubble.ts` floating messages, `createWorld.ts` renderer + camera flight)
- `src/components/`: `ChatWindow`, `SceneRail`, `ContactForm`
- `src/index.css`: Sideby design tokens (mirrors the app's `theme.css`) and all styles
- `public/`: Sideby icon, Sid face, Geist font

Visitors with reduced motion enabled, or without WebGL, get a static version of the same content.
