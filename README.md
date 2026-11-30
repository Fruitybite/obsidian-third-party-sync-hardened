# Third-party Sync (Hardened) 26.3.2

Personal security fork of [nightfall-yl/obsidian-third-party-sync](https://github.com/nightfall-yl/obsidian-third-party-sync), with **Dropbox, S3, WebDAV and personal OneDrive** support for Obsidian desktop, Android and iOS (Obsidian 1.11.4+).

**[Download 26.3.2](https://github.com/Fruitybite/obsidian-third-party-sync-hardened/releases/tag/26.3.2)** · **[한국어 설치 및 Dropbox 연결 안내](docs/INSTALL_KO.md)** · **[Recovery and verification notes](docs/RECOVERY.md)**

## Install

In BRAT, add `Fruitybite/obsidian-third-party-sync-hardened` and select **26.3.2**. Both desktop and mobile use the same release assets. For manual installation, copy `main.js`, `manifest.json` and `styles.css` into `<vault>/.obsidian/plugins/third-party-sync-hardened/`. Preserve your existing `data.json` when updating this fork.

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

**This is a recovered distribution snapshot, not a recovered TypeScript development tree.** The temporary workspace holding the original security/Dropbox TypeScript edits and their tests was lost before publication. The saved installation ZIP survived and was restored byte-for-byte. No claim is made that those original TypeScript files were recovered.

- `main.js` is the exact verified 26.3.2 executable bundle, including the security fixes and Dropbox code.
- `code/main.readable.js` is a mechanical Prettier 2.8.8 formatting of that bundle for inspection. It includes bundled dependencies and retains the generated identifier names; it is not the lost handwritten TypeScript.
- The inherited `src/`, original esbuild configuration and other upstream development files are **unmodified reference material only**. They do not contain this release's changes and must not be used to rebuild it.
- `npm run build` verifies and packages the checked-in executable. It deliberately does not compile the inherited upstream source.
- `npm test` rechecks the recovered executable and formatted copy against mocked Obsidian/Dropbox facilities. It does not contact a real Dropbox account. Earlier pre-loss source/bundle checks passed 43 tests; that original harness is not included because it did not survive.

See [RECOVERY.md](docs/RECOVERY.md) for hashes and the remaining limitations. This fork is not an upstream release, an official Obsidian sync service or a complete security certification. Live Windows/Android/iOS and Dropbox-account testing remains necessary.

## Verify and package

```sh
npm ci --ignore-scripts
npm run verify
npm test
npm run build
```

The release workflow validates the preserved runtime, tests it, and packages the same files for BRAT and manual installation. It never regenerates the executable from the unpatched upstream TypeScript.
