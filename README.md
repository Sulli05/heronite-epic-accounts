# Epic Accounts for Heronite

Unofficial Heronite extension (not affiliated with Epic Games) that backs
up and switches between multiple Epic Games accounts **without signing
in through the Epic Games launcher**.

Heronite (through Legendary) keeps a single Epic session on disk: the
`user.json` in its `legendary` data folder. This extension backs up that
session per account and, when you pick an account, writes it back and
updates the `userInfo` shown in Heronite's `store/config.json`. Game
launches from Heronite then show that account in-game.

## What it does

- **Back up current account** — saves the session Heronite is currently
  signed in with, under a name you choose (menu or command palette).
- **Load account** — "Load Epic account…" in the menu opens a list of
  your backed-up accounts; picking one applies it.
- **Manage accounts** — its own page ("Epic Accounts") lists the backups
  and supports back up, load, rename and delete (delete asks first).
- **No duplicates** — backing up a session that is already stored (same
  account and refresh token) reports it instead of creating a second
  copy.
- The interface is in Spanish, switching to English when Heronite's
  language is English.

## Privacy and permissions

This extension handles session tokens, so here is exactly what it does
with them:

- It **never asks for or sees an Epic password**. It only reads the
  `user.json` that Heronite/Legendary already wrote after a normal
  sign-in.
- `[permissions.files]` asks for **read-write on two folders you pick
  yourself** in the extension's settings, and nothing else:
  - Heronite's `legendary` folder — to read the current `user.json` when
    backing up, and to write the chosen account's `user.json` when
    loading it.
  - Heronite's `store` folder — to update `config.json`'s `userInfo`
    (display name/account id) so Heronite shows the loaded account.
- Session backups (the full `user.json`, refresh token included) are
  stored with `secrets.*` in the **system keyring** (Linux) / DPAPI
  (Windows) — never in the extension's `storage.*`, which is included
  in Heronite Collection backups. Storage holds only the account index:
  backup name, display name, account id and date. If the keyring is
  unavailable, backing up fails outright; there is no plaintext
  fallback. Deleting a backup in the UI also deletes its secret.
- They are never uploaded anywhere: the manifest declares **no network
  permission** and the script makes no `http` calls.
- Nothing is logged: errors are reported to you in the UI, and the
  script's log lines contain only error text, never file contents.

Treat access to the keyring entries like passwords: anyone who can
read them controls the Epic account session.

## Setup

1. Install the package (`epic-accounts-1.3.0.heronite-ext`) with
   *Install from file…* in Heronite (Add-ons → Extensions), or install
   this folder as an extension.
2. In **Settings → Extensions → Epic Accounts**, choose the folders
   where Heronite keeps the Epic session and its shown configuration.
   The usual paths are:

   | | Legendary session (`user.json`) | Store config (`config.json`) |
   | --- | --- | --- |
   | Linux | `~/.local/share/heronite/legendaryConfig/legendary` | `~/.local/share/heronite/store` |
   | Windows | `%APPDATA%\heronite\data\legendaryConfig\legendary` | `%APPDATA%\heronite\data\store` |

   On Windows portable installs, use the `data` folder next to the
   program instead of `%APPDATA%`. The extension detects the OS and
   shows the suggested path for yours; change the folders in settings
   only if your Heronite data lives elsewhere.
3. Sign in to Epic in Heronite as usual, open the **Epic Accounts**
   page, and back up the current account under a name. Repeat for each
   account. Afterwards, switching is instant from the menu.

## Known limitation

Heronite caches its Epic session when it opens, and no extension API
call reloads it. After switching accounts, the **Stores and apps**
settings page may keep showing the previous account until Heronite is
restarted. Games launched from Heronite read the session file at launch
and already use the new account (verified in practice). The extension
says so in its confirmation message.

## Building the package

```sh
heronite-rs ext check .
heronite-rs ext pack . dist   # dist/epic-accounts-1.3.0.heronite-ext
```

## License

MIT — see `LICENSE`. Unofficial and not affiliated with Epic Games,
Heronite or Legendary.
