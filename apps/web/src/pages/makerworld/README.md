# MakerWorld China

`/makerworld` is a public workspace linked from Dashboard. It resolves China model links, lists print profiles, descriptions, guides and materials, and saves the selected 3MF.

Desktop uses fixed native HTTP endpoints and the native Save dialog. The shared DMbuddy service retains its own daily quota. Optional personal China access tokens are held only in component memory and sent only to the native China client; they are never stored or sent to the shared service. The direct path remains subject to MakerWorld permissions and rate limits.

Browser builds use `VITE_API_URL` (or the current origin) `/api/makerworld/*` routes in `services/api`. GitHub Pages needs a separately hosted API; the page explains this and links to desktop/reference when unavailable. Development proxies `/api/makerworld` to port 8787.

Protocol findings and limitations: `docs/MAKERWORLD-CHINA.md`. Never render upstream HTML as trusted markup or put tokens into history/storage/logs.
