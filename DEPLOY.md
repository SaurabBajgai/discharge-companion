# Deploy to AWS Amplify Hosting (free tier) — console route

This app needs no cloud resources for the core loop: everything ships as one Next.js
app on Amplify Hosting's free tier. No AWS CLI or local credentials required.

## Steps (console, ~15 minutes with the AWS account login)

1. Sign in to the **AWS Console** → search "Amplify" → **AWS Amplify Hosting**.
2. **Deploy / Host web app** → choose **GitHub** → authorize the AWS Amplify app in
   GitHub (one OAuth screen) → pick repo `SaurabBajgai/discharge-companion`, branch `main`.
3. App build settings: the committed `amplify.yml` is picked up automatically.
   IAM role: create new (console offers a one-click service role).
4. **Save and deploy** → wait for Provision/Build/Deploy to finish → copy the
   `https://main.<id>.amplifyapp.com` URL.
5. Fill that URL into the Builder Center project draft, field
   "Endpoint or live demo" (draft autosaves).
6. **AWS Agent Toolkit (mandatory proof):** install the AWS Agent Toolkit and run its
   Amplify skill on this repo; screenshot the skill running + keep the generated
   artifacts/branch for the submission's proof attachment.

## If the Next 16 build fails on Amplify compute

Amplify's SSR compute sometimes lags the newest Next major. This app is fully
static, so the one-line fallback:

```ts
// next.config.ts → add:
output: "export",
```

Then change `amplify.yml` artifacts to `baseDirectory: out` and redeploy. Costs nothing,
keeps the URL identical. Switch back if/when the Bedrock route (needs SSR) is added.

## Bedrock (AI plain-English rewrite) — open cost item

Organizers have not yet answered whether separately-billed services (Bedrock) are
allowed (discussion thread unanswered as of Dec 8). The app is built so Bedrock is an
enhancement behind an interface — the deterministic jargon pass is the shipped demo. If
Bedrock is cleared, the rewrite route lands behind an env flag; if not, the demo and
article stand alone.
