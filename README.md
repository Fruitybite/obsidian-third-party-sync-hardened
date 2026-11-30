# Third-party Sync (Hardened) 26.3.3

Personal security fork of [nightfall-yl/obsidian-third-party-sync](https://github.com/nightfall-yl/obsidian-third-party-sync), with **Dropbox, S3, WebDAV and personal OneDrive** support for Obsidian desktop, Android and iOS (Obsidian 1.11.4+).

**[Download 26.3.3](https://github.com/Fruitybite/obsidian-third-party-sync-hardened/releases/tag/26.3.3)** · **[한국어 설치 및 Dropbox 연결 안내](docs/INSTALL_KO.md)** · **[Source history and verification notes](docs/RECOVERY.md)**

## Fixed in 26.3.3

Dropbox metadata validation now uses the authoritative `path_lower` and original `name` instead of treating `path_display` as an authoritative path. The sync folder itself is excluded from vault items, Unicode-equivalent root names compare correctly, and encrypted filenames retain their case. Out-of-folder paths, traversal and inconsistent filename metadata still stop the sync.

The 40 mocked runtime/source checks include regressions that fail on 26.3.2. Keep your current new remote folder, encryption password and authorization when upgrading. There is no need to delete partial uploads or reset settings. This fix does not make existing Remotely Save ciphertext compatible.

## Install

In BRAT, add `Fruitybite/obsidian-third-party-sync-hardened` and select **26.3.3**. If BRAT is frozen on 26.3.2, edit its tracked version before updating. Both desktop and mobile use the same release assets. For manual installation, copy `main.js`, `manifest.json` and `styles.css` into `<vault>/.obsidian/plugins/third-party-sync-hardened/`. Preserve your existing `data.json` when updating this fork.

Back up your vault and disable other sync plugins before migrating. Select **Dropbox**, set a **new** remote subfolder such as `Notes-Hardened`, then use **Connect Dropbox → Open browser**. Approve Dropbox and paste the displayed one-use code into Obsidian. Authorize each device separately and use the same remote folder/encryption password on all devices.

Remotely Save ciphertext is **not compatible** with this plugin. Upload decrypted local notes into the new subfolder first. The default public Dropbox app key comes from Remotely Save 0.5.25; its name may appear on consent, and its existing application folder is used. Tokens are kept separately in this fork's SecretStorage keys.

## What changed

- Dropbox PKCE authorization and offline refresh, paginated listing, upload/download, empty folders, soft deletion and chunked uploads.
- External settings links cannot apply settings. Reviewed manual imports discard OAuth/internal state and disable automatic sync.
- Dry runs stop after planning. Remote listing/checks do not create cloud folders in read-only mode.
- Exclude this fork, upstream Third-party Sync and Remotely Save plugin directories from sync to protect their credentials and executable code.
- Restrict credential-bearing Microsoft/Dropbox calls to their fixed HTTPS endpoints; isolate OAuth token storage.
- Correct modification-ratio protection and update vulnerable bundled dependencies before the original 26.3.2 build.

## Source and build status — read before developing

The original TypeScript edits for 26.3.2 were lost before publication; that version was recovered from its saved executable. **From 26.3.3 onward, `code/main.readable.js` is the maintained JavaScript source and `main.js` is rebuilt reproducibly from it.** The original handwritten TypeScript has not been recovered.

- `main.js` is the generated desktop/mobile runtime, including the security fixes and Dropbox code.
- `code/main.readable.js` started as a mechanical formatting of the recovered bundle and now includes the maintained Dropbox path fix. It includes bundled dependencies and retains generated identifier names outside the new helper; it is not the lost handwritten TypeScript.
- The inherited `src/`, original esbuild configuration and other upstream development files are **unmodified reference material only**. They do not contain this release's changes and must not be used to rebuild it.
- `npm run build` rebuilds the JavaScript runtime, verifies it against release checksums and packages the files. It deliberately does not compile the inherited upstream TypeScript.
- `npm test` runs 40 checks on the built runtime and maintained source with mocked Obsidian/Dropbox facilities. It does not contact a real Dropbox account. Earlier pre-loss checks passed 43 tests; that original harness did not survive.

See [RECOVERY.md](docs/RECOVERY.md) for hashes and the remaining limitations. This fork is not an upstream release, an official Obsidian sync service or a complete security certification. Live Windows/Android/iOS and Dropbox-account testing remains necessary.

## Verify and package

```sh
npm ci --ignore-scripts
npm run build
npm test
python3 scripts/package-release.py
```

The release workflow rebuilds from the maintained JavaScript, tests it, and packages the same files for BRAT and manual installation. It never uses the unpatched upstream TypeScript.
