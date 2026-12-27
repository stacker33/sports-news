# The page's inbox: Cloudflare setup (free, about 5 minutes)

Editors' requests from the site go here (`inbox-worker.js`). ntfy.sh, used before, refuses publishes from web pages.

1. Sign up at **dash.cloudflare.com/sign-up** (email and password, no credit card).
2. **Storage & Databases** → **D1 SQL Database** → **Create**. Name: `radar-inbox`.
3. **Compute (Workers)** → **Workers & Pages** → **Create** → **Create Worker** ("Hello World"). Name: `radar-inbox` → **Deploy**.
4. In the worker: **Bindings** → **Add** → **D1 database**. Variable name: `DB` (exactly). Database: `radar-inbox` → **Deploy**.
5. **Edit code**: delete everything, paste all of `worker/inbox-worker.js`, **Deploy**.
6. Copy the address (`https://radar-inbox.<your-name>.workers.dev`) and send it to Claude.

Address in use: `https://radar-inbox.studio-deploy.workers.dev`
