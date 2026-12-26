# flr.py - free-lunch-renderer control CLI

One script for the whole loop: **encrypted GitHub PAT -> git upload -> GitHub Actions render -> artifact download**.

```text
tools/flr.py
├── login     store a GitHub PAT encrypted for this OS user
├── whoami    check the stored token (masked), repo access, workflow
├── logout    delete the stored token
├── upload    commit local changes and push to GitHub
├── render    dispatch render-short.yml, wait, download the final MP4
├── download  wait for / download artifacts of an existing run
├── ship      upload + render in one go
└── runs      list recent runs of render-short.yml
```

Requires Python 3.8+ and `requests` (`python -m pip install requests`). On non-Windows systems `cryptography` is also needed (Fernet fallback).

## Quick start

```bash
# 1) one-time: copy the PAT (Ctrl+C), then let flr.py read it from the clipboard
#    (it is encrypted, saved, and the clipboard is cleared — no typing, nothing echoed)
python tools/flr.py login --clipboard
#    or paste into a hidden prompt instead:
#    python tools/flr.py login
python tools/flr.py whoami

# 2) commit + push local changes
python tools/flr.py upload -m "Add EP1 short"

# 3) dispatch the render workflow, watch it, download the final MP4 into out/
python tools/flr.py render hanggang_dito_lang_talia_ep1 --version "Kaya Pala Version" --chunks 16

# all three at once
python tools/flr.py ship hanggang_dito_lang_talia_ep1 --version "Kaya Pala Version" -m "Add EP1 short"
```

Run `python tools/flr.py <command> --help` for the exact flags.

## Token: how it is stored and used

| | |
|---|---|
| `tools/.flr_auth` (beside flr.py) | **embedded cache** — same DPAPI ciphertext, auto-loaded first so the folder works with no login prompt. Gitignored (never pushed). No PAT is readable inside: only `{"version","scheme","data"}` with base64 ciphertext. |
| Windows user store | `%APPDATA%\flr-renderer\token.json` - encrypted with **DPAPI**, current-user scope. Only the same Windows account can decrypt it. No passphrase. |
| Linux / macOS | `~/.config/flr-renderer/token.json` + `token.key` (Fernet, mode 600) — user store only, no embedded cache |

Lookup order: `FLR_GH_TOKEN` / `GITHUB_TOKEN` env -> `tools/.flr_auth` -> user store.
A cache copied from another PC or user simply fails DPAPI and is skipped (falls back to the store).

- The token is decrypted in memory only for the running command.
- It is never written to the repo, `.git/config`, remotes, the credential manager, or workflow files.
- `upload` injects it only into that one `git push` process through `GIT_CONFIG_COUNT` / `http.https://github.com/.extraHeader` env config, with `credential.helper=` disabled and `GIT_TERMINAL_PROMPT=0`. It never appears on a command line.
- `download` lets `requests` follow GitHub's 302 to the signed artifact URL; the `Authorization` header is dropped on the host change.
- `login` validates the token with `GET /user` before saving; a rejected token is not stored.
- `whoami` / `login` only ever print a masked token (`github_pat_*** (len N)`).

### Fine-grained PAT permissions

Select only the target repository under **Repository access**, then:

| Permission | Level | Needed for |
|---|---|---|
| Contents | Read and write | `upload` (git push) |
| Actions | Read and write | `render` (dispatch), `download` (runs, artifacts) |
| Workflows | Read and write | only when pushing `.github/workflows/*` changes |
| Metadata | Read (automatic) | everything |

A classic PAT works too (`repo` + `workflow` scopes).

### Environment overrides

| Variable | Effect |
|---|---|
| `FLR_GH_TOKEN` / `GITHUB_TOKEN` | use this token for one invocation instead of the encrypted store |
| `FLR_CONFIG_DIR` | move the default config folder |
| `FLR_TOKEN_STORE` | point at an explicit token file |
| `FLR_LOCAL_AUTH` | point at an explicit embedded-cache file (default `tools/.flr_auth`) |
| `FLR_POLL_SECONDS` | run polling interval (default `10`) |

## Commands

### `login [--clipboard | --token-stdin]`

Gets the PAT, checks it against GitHub, encrypts it (DPAPI on Windows), saves the user store **and** the embedded `tools/.flr_auth` cache, then prints the login plus repo/workflow access.

- `--clipboard` (Windows): copy the PAT with Ctrl+C first; flr.py reads the clipboard via the Win32 API, saves it, then empties the clipboard. Nothing is echoed or typed into the terminal.
- default: hidden `getpass` prompt.
- `--token-stdin`: read the token from stdin (piping from a password manager).

### `whoami`

Shows the GitHub login, the masked token and where it is stored, repo push access, and whether the workflow file is visible.

### `logout`

Deletes the stored token (user store, `token.key` on non-Windows, and the embedded `tools/.flr_auth` cache).

### `upload [-m MSG] [--paths ...] [--no-commit] [--branch B] [--dry-run]`

1. Prints local changes (`git status --porcelain`).
2. Stages everything (`git add -A`, `.gitignore` still applies) or only `--paths`.
3. Commits if something is staged; message is `-m`, or auto: `Upload <paths>`, `Update short: <name>`, `Update render sources (N files)`.
4. Pushes `HEAD` to `refs/heads/<current branch>` (or `--branch`) at `https://github.com/<repo>.git`.
5. Verifies the remote tip equals local `HEAD` through the API.

`--no-commit` pushes existing commits only. `--dry-run` shows what would happen and makes no API calls or changes. `--repo owner/name` overrides the repo detected from `origin`.

### `render SHORT [options]`

Dispatches `.github/workflows/render-short.yml` on the target ref.

| Option | Default | Meaning |
|---|---|---|
| `SHORT` | required | folder under `shorts/` (e.g. `taho_v6`, `hanggang_dito_lang_talia_ep1`) |
| `--version V` | `Rick Version` | character style. Validated against the `version` options in the workflow file **as it exists on the ref** (read via the API before dispatch); a mismatch fails with the real option list instead of a 422. |
| `--chunks N` | `0` | parallel chunk runners 1-64; 0 = `short.json` |
| `--total-frames N` | `0` | frames to render; 0 = `short.json` |
| `--html-file F` | workflow default | HTML file inside the short folder |
| `--output-name F` | workflow default | final MP4 filename |
| `--ref R` | current branch | git ref to run on |
| `--timeout MIN` | `90` | minutes to wait for the run |
| `--out DIR` | `<repo>/out` | download folder (gitignored) |
| `--no-wait` | off | dispatch only and exit |

After dispatch the script finds the new run (newest `workflow_dispatch` run on that ref created after the dispatch), prints the run URL, then polls until `completed`, printing a line whenever status or job count changes.

- **success** -> downloads the final artifact (name ends in `-mp4`, not `chunk-*`) into `--out`, unzips it safely (zip-slip protected), prints the file path and size.
- **failure / cancelled / timed_out** -> exit 1, lists the failed jobs and their failed steps, prints the run URL.
- **timeout** -> exit 3; the run keeps going. Resume with `python tools/flr.py download <run_id>`.

### `download RUN_ID [--timeout MIN] [--out DIR] [--all] [--no-wait]`

Same wait + download half as `render`, for a run started anywhere (web UI, another machine). `--all` also downloads the `chunk-*` artifacts. `--no-wait` returns exit 2 if the run is still going.

### `ship SHORT [upload options] [render options]`

Runs `upload` then `render`. All flags from both commands are accepted (e.g. `-m`, `--paths`, `--version`, `--chunks`, `--out`). The workflow version check runs after the push, so newly pushed workflow options are the ones validated.

### `runs [--limit N]`

Table of recent runs: run id, status, conclusion, created (UTC), branch, URL.

## Exit codes

| Code | Meaning |
|---|---|
| 0 | success |
| 1 | error (API error, push failed, run failed, no artifact) |
| 2 | `--no-wait` download: run not finished yet |
| 3 | wait timed out (run still going) |
| 4 | dispatched but no new run appeared within 60 s |

## Common errors and what they mean

| Message | Fix |
|---|---|
| `401 Bad credentials` | token invalid or expired -> `python tools/flr.py login` |
| `403 Resource not accessible by personal access token` | fine-grained PAT is missing a permission (see table above) |
| `404` on repo/workflow | fine-grained PAT does not include the repository under Repository access |
| `422` on dispatch | wrong input for the workflow (short folder missing on that ref, or `version` not an option there) |
| push rejected, `non-fast-forward` | remote has newer commits -> `git pull --rebase --autostash`, then `upload` again |
| push rejected mentioning `workflow` | PAT lacks Workflows write / classic `workflow` scope |
| `DPAPI could not decrypt the token` | run `login` again as the same Windows user (a stale `tools/.flr_auth` from another PC is skipped automatically) |
| `--version ... is not offered ... on 'main'` | push your workflow changes with `upload` first, or pick one of the listed options |
