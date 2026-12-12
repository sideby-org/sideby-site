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

**Before release:** In the Sideby AWS account (`eu-central-1`), verify `sideby.community` in SES using the DKIM CNAMEs in the central DNS account. While SES is sandboxed, confirm that the receiving address is verified too. The visitor is only the Reply-To address. Confirm the deploy role can provision API Gateway, Lambda and its execution role, CloudWatch alarms and SNS.

**Change inbox:** Update only the SSM SecureString `/sideby-site/prod/contact/recipient` in that region. Lambda reads it on every valid submission. No redeployment required. Never put the address in a `VITE_` variable. Replies from the receiving inbox will show its outgoing identity. Configure `/sideby-site/dev/contact/recipient` separately with the SES simulator address `success@simulator.amazonses.com`.

SST passes the public `VITE_CONTACT_ENDPOINT` to Vite. Without an endpoint a local build shows a placeholder. Run `pnpm test` with Node 22. API Gateway throttling is shared across the route. HTTP 202 means SES accepted the message, not that it reached the inbox.

**After release:** Subscribe an operations channel to the `contactAlerts` SNS topic from SST outputs and confirm the subscription. Alarms cover API 5xx and regional account-wide SES bounces. Submit an enquiry from the production site, confirm receipt and check Reply-To. Repeat this check after changing the recipient.

## Structure

- `src/content.ts`: all copy, scenes and the chat scripts
- `src/world/`: the 3D world (`art.ts` models, `bubble.ts` floating messages, `createWorld.ts` renderer + camera flight)
- `src/components/`: `ChatWindow`, `SceneRail`, `ContactForm`
- `src/index.css`: Sideby design tokens (mirrors the app's `theme.css`) and all styles
- `public/`: Sideby icon, Sid face, Geist font

Visitors with reduced motion enabled, or without WebGL, get a static version of the same content.
