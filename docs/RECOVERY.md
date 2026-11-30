# 26.3.2 recovery record

The original temporary development workspace disappeared before GitHub publication. The handwritten TypeScript modifications, local commits `e741e54a48f7124fba842cfea8203b5f21e497f1` / `ec8467efa345f26843d7c06ec42800ae44b6a46b`, and original test harness were not recoverable. Those commit identifiers are provenance recorded before the loss, not commits available in this fork.

The previously delivered `third-party-sync-hardened-26.3.2.zip` was recovered from its saved copy and matched the recorded original:

| Artifact | Bytes | SHA-256 |
| --- | ---: | --- |
| Original delivered ZIP | 312767 | `dbfad8623690b7edd8bbfa0f1ac0dc360e8eed20c62758ea72278af893b9abe0` |
| Executable main.js | 1066159 | `2f1872e40dede2784fd6617785e8d9d9337c8a983a207fde2b6d3bf983e0dab3` |

The published executable, manifest and stylesheet retain their exact original bytes. The publication ZIP updates the installation guide to reflect that the GitHub release is now available, so its archive hash differs from the older delivered ZIP. `SHA256SUMS.txt` checks the three executable plugin files.

`code/main.readable.js` was generated using Prettier 2.8.8. It contains the complete executable code in formatted form, including dependencies; variable names remain generated. It is supplied as an inspection aid, not as a replacement for the missing TypeScript development sources. Tests load both versions with mocked Obsidian facilities and intercept all network calls.

The inherited upstream tree comes from `nightfall-yl/obsidian-third-party-sync` commit `04507a5a7d823ad32541a9db9310161c941ca6db`. Its TypeScript source is **upstream reference material**, not the source of the hardened executable. The new package scripts and release workflow preserve the known executable rather than compiling this older source and accidentally dropping security fixes.

Before the workspace loss, the original build, lint, 43 source/bundle checks and production-dependency audit (zero findings) passed. These are historical results from creation, not new certification of a recovered TypeScript tree. The fresh publication checks cover the preserved runtime and its formatted copy only. No live cloud credentials or user vault are used for tests.

Known limitations remain: Remotely Save ciphertext is incompatible; use a fresh remote folder and migrate decrypted local notes. The existing Third-party Sync AES-GCM format and 20,000-round PBKDF2 setting remain unchanged. Local data.json obfuscation is reversible. The default Dropbox application belongs to Remotely Save, while tokens are separately stored for this fork. Real Dropbox-account and desktop/mobile device tests have not been performed here.
