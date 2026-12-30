// Starts the publish-scheduled GitHub workflow on time, because GitHub's own cron can run hours late.
// The workflow decides what is due, so an extra start posts nothing.
const URL =
  "https://api.github.com/repos/ItsDew20/queryunstuck-studio/actions/workflows/publish-scheduled.yml/dispatches";

export default {
  async scheduled(event, env) {
    const res = await fetch(URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "publish-timer",
      },
      body: JSON.stringify({ ref: "main" }),
    });
    // Throwing marks the run as failed in the Cloudflare dashboard.
    if (!res.ok) throw new Error(`GitHub returned ${res.status}: ${await res.text()}`);
    console.log("publish-scheduled started");
  },
};
