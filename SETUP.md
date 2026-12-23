# Setting up 말벗

The app works in practice mode until step 5. Do the steps in order.

**Never put the Claude key or the family passcode in these files.** This repo is public.

## 1. Put the app on GitHub

1. Create a **public** repo on GitHub and upload everything in this folder.
2. In the repo, open **Settings > Pages**. Choose **Deploy from a branch**, then `main` and `/ (root)`.
3. After a minute or two, open the address GitHub shows, such as `https://your-name.github.io/your-repo/`.

You can already try practice mode on an iPhone at this address.

## 2. Tell the server which website may use it

In `server/wrangler.toml`, replace `YOUR-GITHUB-NAME` with your GitHub name in lowercase. Keep only the part up to `.github.io`: no repo name and no `/` at the end. Save the change to GitHub.

## 3. Create the server on Cloudflare

1. Make a free account at <https://dash.cloudflare.com>.
2. Open **Workers & Pages**, create a Worker, and choose to import a GitHub repository. Pick this repo.
3. Use these settings:
   - **Name:** `malbeot-server`
   - **Root directory:** `server`
   - **Build command:** leave empty
   - **Deploy command:** `npx wrangler deploy`
4. Deploy, then copy the server's address. It ends in `.workers.dev`.

If the deploy complains about the `USAGE` storage, create a KV namespace in the Cloudflare dashboard and add its ID under `binding = "USAGE"` in `wrangler.toml`, like this: `id = "the-id"`. The ID is not a secret.

## 4. Add the two secrets

1. Sign in at <https://platform.claude.com>, buy the smallest amount of credit, and leave automatic reload **off**. Then create an API key.
2. In Cloudflare, open the server's **Settings > Variables and Secrets** and add two items, both with the type **Secret**:
   - `ANTHROPIC_API_KEY`: the key you just made
   - `FAMILY_PASSCODE`: a passcode you choose, at least 8 characters and hard to guess
3. Click **Deploy**.

## 5. Connect the app

In `js/config.js`, paste the server's address between the quotes and save the change to GitHub. Practice mode turns off within a few minutes.

## 6. Set up each iPhone or iPad

1. Open the app's address in **Safari**, tap **Share**, then **Add to Home Screen**.
2. Open it from the new icon, tap 말하기, and type the family passcode. This is needed once per device.
3. Allow the microphone when asked.
4. Test all three buttons, and the sound, before handing it over.

## If something goes wrong

| Message in the app | What to check |
|---|---|
| 인터넷이 연결되지 않았어요 | If the internet works, check the address in `config.js` and the website in `wrangler.toml` |
| 서버 준비가 덜 됐어요 | A secret from step 4 is missing, or the passcode is under 8 characters |
| 번역 서비스에 문제가 있어요 | The Claude key is wrong, or the credit has run out |
| 오늘 쓸 수 있는 만큼 다 썼어요 | The daily limit was reached. Change `DAILY_LIMITS` in `server/worker.js` |

To lock everyone out, for example after losing a phone, change `FAMILY_PASSCODE` in Cloudflare. Each device will ask for the new one.

## Previewing on a Windows PC

Run `powershell -ExecutionPolicy Bypass -File tools/serve.ps1`, then open <http://localhost:8080>.
