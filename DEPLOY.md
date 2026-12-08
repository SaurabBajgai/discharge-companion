# Deploy to AWS Amplify Hosting (free tier)

The core app needs no other cloud resources. It is one Next.js app on Amplify Hosting.
You do not need the AWS CLI or local credentials.

## Steps in the AWS console (about 15 minutes)

1. Sign in to the **AWS Console**. Search for "Amplify". Open **AWS Amplify Hosting**.
2. Choose **Deploy / Host web app**, then **GitHub**. Let AWS Amplify use your GitHub
   account. Pick the repo `SaurabBajgai/discharge-companion` and the branch `main`.
3. Amplify reads the build settings from `amplify.yml` in the repo. For the IAM role,
   let the console make a new service role.
4. Choose **Save and deploy**. Wait for Provision, Build and Deploy to finish. Copy the
   `https://main.<id>.amplifyapp.com` address.
5. Put that address in the Builder Center project draft, in the field "Endpoint or live
   demo". The draft saves itself.
6. **AWS Agent Toolkit (required proof):** install the AWS Agent Toolkit. Use its
   Amplify skill on this repo. The rules say the skill must be "installed and used to
   build your app", so use it for real build steps. Take screenshots while it runs.
   Keep the files or branch it makes.

## Check after each push

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://discharge-companion.amplify.app
curl -s -X POST https://discharge-companion.amplify.app/api/rewrite -d '{}'
```

The first command must print `200`. While the AI rewrite is off, the second must give
`424` with JSON. When the AI rewrite is on, it must give `400` (the letter is empty).

## If the Next 16 build fails on Amplify

Amplify compute can be slower to support a new Next.js version. The core page is static,
so you can export it as static files. In `next.config.ts`, add:

```ts
output: "export",
```

Then set `baseDirectory: out` in `amplify.yml` and deploy again. A static export removes
the AI route, because that route needs a server.

## Turn on the AI rewrite (Amazon Bedrock)

Do this only after the organisers say that Bedrock is allowed in a free-tier entry.
Bedrock is billed separately from Amplify.

1. In the Bedrock console, in your chosen Region, make sure your account can use the
   model (default `amazon.nova-micro-v1:0`).
2. Give the Amplify compute role permission `bedrock:InvokeModel` on that model.
3. In Amplify, under **Environment variables**, add `NEXT_PUBLIC_BEDROCK_ENABLED=1`. If
   you use a different model or Region, also add `BEDROCK_MODEL_ID` and
   `BEDROCK_REGION`.
4. Deploy again. The variable starts with `NEXT_PUBLIC_`, so it is read at build time.
5. Open the live app, load a sample letter, and press **Rewrite with AI**. Check that
   no warning about missing numbers shows.

The route logs only the error type. It never logs the letter.
