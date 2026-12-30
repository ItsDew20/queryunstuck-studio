# publish-timer

A Cloudflare Worker that starts the `publish-scheduled` workflow at 19:01, 19:16 and 19:31 IST.
The workflow's own cron stays as a fallback. If the publishing slot changes, change `crons` too.

## Set up (once)

1. GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token.
   Repository access: only `queryunstuck-studio`. Permissions: **Actions: Read and write**.
2. In this folder:

       npx wrangler@4 login
       npx wrangler@4 deploy
       npx wrangler@4 secret put GITHUB_TOKEN   # paste the token at the prompt

When the token expires, create a new one and run `secret put` again.
