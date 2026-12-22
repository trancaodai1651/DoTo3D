# Desktop shell

DoTo3D bundles the web application inside Tauri 2 (`apps/desktop/src-tauri`) for Windows (NSIS) and macOS (Universal DMG) with native file saving (`save_export_file`), MakerWorld China native requests, and signed auto-updates.

```bash
corepack pnpm dev:desktop
corepack pnpm tauri:build
```
