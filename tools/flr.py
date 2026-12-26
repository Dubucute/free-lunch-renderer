#!/usr/bin/env python3
"""flr.py - free-lunch-renderer control CLI.

Encrypted GitHub PAT -> git upload -> GitHub Actions render -> artifact download.

Subcommands
-----------
  login     Store a GitHub PAT encrypted for this OS user (Windows DPAPI; Fernet elsewhere).
  whoami    Check the stored token (masked), repo access and the render workflow.
  logout    Delete the stored token.
  upload    Commit local changes and push to GitHub with the decrypted PAT.
  render    Dispatch render-short.yml, wait for the run, download the final MP4.
  download  Wait for / download artifacts of an existing run:   flr.py download <run_id>
  ship      upload + render in one go.
  runs      List recent runs of the render workflow.

The token is never written to the repo, .git/config, remotes, or workflow files.
"""
import argparse
import base64
import getpass
import json
import os
import re
import shutil
import subprocess
import sys
import time
import zipfile
from datetime import datetime, timedelta, timezone
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
API_ROOT = "https://api.github.com"
DEFAULT_REPO = "Dubucute/free-lunch-renderer"
DEFAULT_WORKFLOW = "render-short.yml"
DEFAULT_BRANCH = "main"
POLL_SECONDS = float(os.environ.get("FLR_POLL_SECONDS", "10"))

try:
    import requests
except ImportError:  # pragma: no cover
    print("ERROR: Python package 'requests' is required:  python -m pip install requests", file=sys.stderr)
    raise SystemExit(1)


def eprint(*a):
    print(*a, file=sys.stderr, flush=True)


def die(msg, code=1):
    eprint("ERROR: " + msg)
    raise SystemExit(code)


# --------------------------------------------------------------------------- #
# Encrypted token store
# --------------------------------------------------------------------------- #

_DPAPI_ENTROPY = b"flr-renderer/github-pat/v1"


def config_dir() -> Path:
    if os.environ.get("FLR_CONFIG_DIR"):
        return Path(os.environ["FLR_CONFIG_DIR"])
    if os.name == "nt":
        base = os.environ.get("APPDATA") or str(Path.home())
        return Path(base) / "flr-renderer"
    return Path(os.environ.get("XDG_CONFIG_HOME") or (Path.home() / ".config")) / "flr-renderer"


def token_store_path() -> Path:
    override = os.environ.get("FLR_TOKEN_STORE")
    if override:
        return Path(override)
    return config_dir() / "token.json"


def _fernet_key_path() -> Path:
    return token_store_path().with_suffix(".key")


def _dpapi_call(protect: bool, data: bytes) -> bytes:
    """Windows DPAPI (current user scope). No passphrase; only this Windows account can decrypt."""
    if sys.platform != "win32":
        raise RuntimeError("DPAPI is only available on Windows")
    import ctypes
    from ctypes import wintypes

    class DATA_BLOB(ctypes.Structure):
        _fields_ = [("cbData", wintypes.DWORD), ("pbData", ctypes.POINTER(ctypes.c_ubyte))]

    def make_blob(raw: bytes):
        buf = ctypes.create_string_buffer(raw, len(raw))
        return DATA_BLOB(len(raw), ctypes.cast(buf, ctypes.POINTER(ctypes.c_ubyte))), buf

    crypt32 = ctypes.WinDLL("crypt32", use_last_error=True)
    kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)
    in_blob, _in_buf = make_blob(data)
    ent_blob, _ent_buf = make_blob(_DPAPI_ENTROPY)
    out_blob = DATA_BLOB()
    CRYPTPROTECT_UI_FORBIDDEN = 0x01

    if protect:
        fn = crypt32.CryptProtectData
        fn.argtypes = [
            ctypes.POINTER(DATA_BLOB), wintypes.LPCWSTR, ctypes.POINTER(DATA_BLOB),
            ctypes.c_void_p, ctypes.c_void_p, wintypes.DWORD, ctypes.POINTER(DATA_BLOB),
        ]
        fn.restype = wintypes.BOOL
        ok = fn(ctypes.byref(in_blob), "flr-renderer GitHub token", ctypes.byref(ent_blob),
                None, None, CRYPTPROTECT_UI_FORBIDDEN, ctypes.byref(out_blob))
    else:
        fn = crypt32.CryptUnprotectData
        fn.argtypes = [
            ctypes.POINTER(DATA_BLOB), ctypes.POINTER(wintypes.LPWSTR), ctypes.POINTER(DATA_BLOB),
            ctypes.c_void_p, ctypes.c_void_p, wintypes.DWORD, ctypes.POINTER(DATA_BLOB),
        ]
        fn.restype = wintypes.BOOL
        ok = fn(ctypes.byref(in_blob), None, ctypes.byref(ent_blob),
                None, None, CRYPTPROTECT_UI_FORBIDDEN, ctypes.byref(out_blob))
    if not ok:
        raise ctypes.WinError(ctypes.get_last_error())
    try:
        return ctypes.string_at(out_blob.pbData, out_blob.cbData)
    finally:
        kernel32.LocalFree.argtypes = [ctypes.c_void_p]
        kernel32.LocalFree.restype = ctypes.c_void_p
        kernel32.LocalFree(ctypes.cast(out_blob.pbData, ctypes.c_void_p))


def _fernet_key() -> bytes:
    key_path = _fernet_key_path()
    if not key_path.exists():
        from cryptography.fernet import Fernet
        key_path.parent.mkdir(parents=True, exist_ok=True)
        key_path.write_bytes(Fernet.generate_key())
        try:
            os.chmod(key_path, 0o600)
        except OSError:
            pass
    return key_path.read_bytes().strip()


def _local_auth_path() -> Path:
    """Opaque encrypted cache sitting beside flr.py (auto-loaded, gitignored)."""
    override = os.environ.get("FLR_LOCAL_AUTH")
    if override:
        return Path(override)
    return Path(__file__).resolve().parent / ".flr_auth"


def _encrypt_token(token: str) -> dict:
    raw = token.encode("utf-8")
    if sys.platform == "win32":
        return {"version": 1, "scheme": "dpapi", "data": base64.b64encode(_dpapi_call(True, raw)).decode("ascii")}
    from cryptography.fernet import Fernet
    return {"version": 1, "scheme": "fernet", "data": Fernet(_fernet_key()).encrypt(raw).decode("ascii")}


def _decrypt_token(blob: dict) -> str:
    scheme = blob.get("scheme")
    raw = base64.b64decode(blob.get("data", ""))
    if scheme == "dpapi":
        if sys.platform != "win32":
            raise RuntimeError("dpapi blob can only be decrypted on Windows by the same user")
        return _dpapi_call(False, raw).decode("utf-8").strip()
    if scheme == "fernet":
        from cryptography.fernet import Fernet
        return Fernet(_fernet_key()).decrypt(raw).decode("utf-8").strip()
    raise RuntimeError(f"unknown token scheme {scheme!r}")


def _atomic_write(path: Path, text: str):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + ".tmp")
    tmp.write_text(text, encoding="utf-8")
    os.replace(tmp, path)
    try:
        os.chmod(path, 0o600)
    except OSError:
        pass


def save_token(token: str) -> str:
    """Encrypt and persist the token. Returns the scheme name ('dpapi' or 'fernet').

    Two copies are written on Windows: the user store (%APPDATA%) and the opaque cache
    beside flr.py (tools/.flr_auth, gitignored) so the folder works without a login prompt.
    Both hold DPAPI ciphertext only - no PAT is readable in either file.
    """
    blob = _encrypt_token(token)
    text = json.dumps(blob)
    _atomic_write(token_store_path(), text)
    if blob["scheme"] == "dpapi":
        _atomic_write(_local_auth_path(), text)
    return blob["scheme"]


def load_token_ex(required=True):
    """Return (token, source). Order: env override -> cache beside flr.py -> user store."""
    env_tok = (os.environ.get("FLR_GH_TOKEN") or os.environ.get("GITHUB_TOKEN") or "").strip()
    if env_tok:
        return env_tok, "env (FLR_GH_TOKEN/GITHUB_TOKEN)"
    local = _local_auth_path()
    if local.is_file():
        try:
            blob = json.loads(local.read_text(encoding="utf-8"))
            return _decrypt_token(blob), f"embedded cache {local} ({blob.get('scheme')})"
        except Exception:
            pass  # copied from another PC / user, or tampered: unusable here -> fall through
    p = token_store_path()
    if p.is_file():
        try:
            blob = json.loads(p.read_text(encoding="utf-8"))
            return _decrypt_token(blob), f"store {p} ({blob.get('scheme')})"
        except Exception as e:
            if not required:
                return None, "none"
            die(f"Could not decrypt the stored token ({e}).\n  Run: python tools/flr.py login")
    if not required:
        return None, "none"
    die("No stored GitHub token. Run:  python tools/flr.py login\n"
        "  (fast path: copy the PAT with Ctrl+C, then:  python tools/flr.py login --clipboard)")


def load_token(required=True):
    return load_token_ex(required)[0]


def _clipboard_get() -> str:
    """Read text from the Windows clipboard (ctypes only, nothing printed)."""
    if sys.platform != "win32":
        die("--clipboard is only available on Windows; use the hidden prompt: python tools/flr.py login")
    import ctypes
    from ctypes import wintypes
    user32 = ctypes.WinDLL("user32", use_last_error=True)
    kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)
    user32.OpenClipboard.argtypes = [ctypes.c_void_p]
    user32.OpenClipboard.restype = wintypes.BOOL
    user32.GetClipboardData.argtypes = [wintypes.UINT]
    user32.GetClipboardData.restype = ctypes.c_void_p
    user32.CloseClipboard.restype = wintypes.BOOL
    kernel32.GlobalLock.argtypes = [ctypes.c_void_p]
    kernel32.GlobalLock.restype = ctypes.c_void_p
    kernel32.GlobalUnlock.argtypes = [ctypes.c_void_p]
    kernel32.GlobalUnlock.restype = wintypes.BOOL
    opened = False
    for _ in range(20):
        if user32.OpenClipboard(None):
            opened = True
            break
        time.sleep(0.1)
    if not opened:
        die("Could not open the Windows clipboard (another app is holding it). Try again.")
    try:
        h = user32.GetClipboardData(13)  # CF_UNICODETEXT
        if not h:
            return ""
        ptr = kernel32.GlobalLock(h)
        try:
            return ctypes.wstring_at(ptr) if ptr else ""
        finally:
            kernel32.GlobalUnlock(h)
    finally:
        user32.CloseClipboard()


def _clipboard_clear() -> bool:
    if sys.platform != "win32":
        return False
    import ctypes
    from ctypes import wintypes
    user32 = ctypes.WinDLL("user32", use_last_error=True)
    user32.OpenClipboard.argtypes = [ctypes.c_void_p]
    user32.OpenClipboard.restype = wintypes.BOOL
    user32.EmptyClipboard.restype = wintypes.BOOL
    user32.CloseClipboard.restype = wintypes.BOOL
    if not user32.OpenClipboard(None):
        return False
    try:
        return bool(user32.EmptyClipboard())
    finally:
        user32.CloseClipboard()


def mask_token(tok: str) -> str:
    if tok.startswith("github_pat_"):
        return f"github_pat_*** (len {len(tok)})"
    if len(tok) > 8:
        return f"{tok[:4]}*** (len {len(tok)})"
    return "***"


# --------------------------------------------------------------------------- #
# GitHub API
# --------------------------------------------------------------------------- #

class GitHubError(RuntimeError):
    pass


def _hint_for(status: int, message: str) -> str:
    m = (message or "").lower()
    hints = []
    if status == 401:
        hints.append("Token is invalid or expired -> run: python tools/flr.py login")
    if status == 403:
        if "resource not accessible" in m:
            hints.append(
                "Fine-grained PAT permission missing. Needed: Actions: Read and write (render/artifacts), "
                "Contents: Read and write (upload), Workflows: Read and write (only to push .github/workflows changes)."
            )
        if "rate limit" in m:
            hints.append("GitHub API rate limit hit; wait a minute and retry.")
    if status == 404:
        hints.append(
            "Not found, or the token cannot see it. A fine-grained PAT must include "
            f"the repository {DEFAULT_REPO} (Repository access -> Only select repositories)."
        )
    if status == 422:
        hints.append("The workflow rejected the inputs (check short_dir exists on that ref and version matches an option).")
    return " ".join(hints)


def _parse_repo(url: str):
    m = re.search(r"github\.com[:/](.+?)(?:\.git)?/?$", (url or "").strip())
    if not m:
        return None
    parts = m.group(1).strip("/").split("/")
    if len(parts) >= 2 and parts[-2] and parts[-1]:
        return f"{parts[-2]}/{parts[-1]}"
    return None


def _git(args, check=True, env=None):
    if env is None:
        env = os.environ.copy()
        env.setdefault("GIT_TERMINAL_PROMPT", "0")
    r = subprocess.run(
        ["git", "-C", str(REPO_ROOT), *args],
        capture_output=True, text=True, encoding="utf-8", errors="replace", env=env,
    )
    if check and r.returncode != 0:
        die(f"git {' '.join(args)} failed:\n{(r.stderr or r.stdout or '').strip()}")
    return r


def detect_repo() -> str:
    try:
        out = _git(["remote", "get-url", "origin"], check=False).stdout.strip()
    except Exception:
        out = ""
    return _parse_repo(out) or DEFAULT_REPO


def _current_branch() -> str:
    r = _git(["rev-parse", "--abbrev-ref", "HEAD"], check=False)
    b = r.stdout.strip()
    return DEFAULT_BRANCH if (not b or b == "HEAD") else b


class GitHub:
    def __init__(self, token: str, repo=None, workflow=DEFAULT_WORKFLOW):
        self.s = requests.Session()
        self.s.headers.update({
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "flr-renderer-cli",
        })
        if repo and "github.com" in repo:
            repo = _parse_repo(repo) or repo
        self.repo = (repo or detect_repo()).strip().strip("/")
        self.workflow = workflow or DEFAULT_WORKFLOW

    # -- plumbing ----------------------------------------------------------- #
    def req(self, method: str, path: str, ok=(200, 201, 204), **kw) -> requests.Response:
        url = path if path.startswith("http") else API_ROOT + path
        r = self.s.request(method, url, timeout=kw.pop("timeout", 60), **kw)
        if r.status_code not in ok:
            msg = ""
            try:
                msg = r.json().get("message", "")
            except Exception:
                msg = (r.text or "")[:200]
            hint = _hint_for(r.status_code, msg)
            raise GitHubError(
                f"GitHub API {r.status_code} for {method} {path}: {msg}" + (f"\n  hint: {hint}" if hint else "")
            )
        return r

    # -- endpoints ---------------------------------------------------------- #
    def user(self):
        return self.req("GET", "/user").json()

    def repo_info(self):
        return self.req("GET", f"/repos/{self.repo}").json()

    def workflow_info(self):
        return self.req("GET", f"/repos/{self.repo}/actions/workflows/{self.workflow}").json()

    def dispatch(self, inputs: dict, ref: str):
        self.req(
            "POST",
            f"/repos/{self.repo}/actions/workflows/{self.workflow}/dispatches",
            ok=(204,),
            json={"ref": ref, "inputs": inputs},
        )

    def list_runs(self, per_page=20):
        r = self.req("GET", f"/repos/{self.repo}/actions/workflows/{self.workflow}/runs?per_page={per_page}")
        return r.json().get("workflow_runs", [])

    def get_run(self, run_id: int):
        return self.req("GET", f"/repos/{self.repo}/actions/runs/{run_id}").json()

    def list_jobs(self, run_id: int):
        r = self.req("GET", f"/repos/{self.repo}/actions/runs/{run_id}/jobs?per_page=100")
        return r.json().get("jobs", [])

    def list_artifacts(self, run_id: int):
        r = self.req("GET", f"/repos/{self.repo}/actions/runs/{run_id}/artifacts?per_page=100")
        return r.json().get("artifacts", [])

    def download_artifact(self, artifact_id: int, dest: Path) -> Path:
        url = f"{API_ROOT}/repos/{self.repo}/actions/artifacts/{artifact_id}/zip"
        # requests follows the 302 to the signed blob URL and strips Authorization on the host change.
        with self.s.get(url, stream=True, timeout=600, allow_redirects=True) as r:
            if r.status_code != 200:
                raise GitHubError(f"Artifact {artifact_id} download failed: HTTP {r.status_code}")
            dest.parent.mkdir(parents=True, exist_ok=True)
            tmp = dest.with_name(dest.name + ".part")
            with open(tmp, "wb") as f:
                for chunk in r.iter_content(1024 * 256):
                    if chunk:
                        f.write(chunk)
            os.replace(tmp, dest)
        return dest


# --------------------------------------------------------------------------- #
# helpers for render / download
# --------------------------------------------------------------------------- #

def _norm_short(s: str) -> str:
    s = (s or "").strip().replace("\\", "/").strip("/")
    if s.startswith("shorts/"):
        s = s[len("shorts/"):]
    if not s or ".." in s.split("/"):
        die(f"Invalid short folder: {s!r}")
    return s


def _out_dir(args) -> Path:
    out = getattr(args, "out", "") or ""
    return Path(out).expanduser().resolve() if out else (REPO_ROOT / "out")


def _safe_extract(zpath: Path, dest: Path):
    out = []
    dest_r = dest.resolve()
    with zipfile.ZipFile(zpath) as z:
        for info in z.infolist():
            if info.is_dir():
                continue
            name = info.filename.replace("\\", "/")
            target = (dest_r / name).resolve()
            if target != dest_r and dest_r not in target.parents:
                raise GitHubError(f"Unsafe path in artifact zip: {info.filename}")
            target.parent.mkdir(parents=True, exist_ok=True)
            with z.open(info) as src, open(target, "wb") as dst:
                shutil.copyfileobj(src, dst)
            out.append(target)
    return out


def _report_failures(gh: GitHub, run_id: int):
    try:
        jobs = gh.list_jobs(run_id)
    except GitHubError as e:
        eprint(f"  (could not list jobs: {e})")
        return
    for j in jobs:
        if j.get("conclusion") in ("failure", "cancelled", "timed_out", "startup_failure"):
            steps = [s.get("name") for s in j.get("steps", []) if s.get("conclusion") == "failure"]
            extra = f"  failed step: {', '.join(steps)}" if steps else ""
            eprint(f"  - {j.get('name')}: {j.get('conclusion')}{extra}")


def _download_run_artifacts(gh: GitHub, run_id: int, out_dir: Path, all_artifacts=False):
    arts = gh.list_artifacts(run_id)
    if not arts:
        die(f"Run {run_id} has no artifacts (expired, or chunk/final upload failed).")
    if all_artifacts:
        picks = arts
    else:
        picks = [a for a in arts if not a["name"].startswith("chunk-") and a["name"].endswith("-mp4")]
        if not picks:
            names = ", ".join(a["name"] for a in arts)
            die(f"No final *-mp4 artifact on run {run_id}. Artifacts present: {names}. Use --all to download everything.")
    out_dir.mkdir(parents=True, exist_ok=True)
    files = []
    for a in picks:
        if a.get("expired"):
            eprint(f"[warn] artifact {a['name']} expired; skipping")
            continue
        zpath = out_dir / (a["name"] + ".zip")
        size_mb = (a.get("size_in_bytes") or 0) / 1e6
        print(f"Downloading artifact {a['name']} ({size_mb:.2f} MB) ...", flush=True)
        gh.download_artifact(a["id"], zpath)
        extracted = _safe_extract(zpath, out_dir)
        try:
            zpath.unlink()
        except OSError:
            pass
        files.extend(extracted)
        print(f"[ok] {a['name']} -> " + ", ".join(str(x) for x in extracted), flush=True)
    return files


def wait_and_download(gh: GitHub, run_id: int, timeout_min: int, out_dir: Path,
                      all_artifacts=False, no_wait=False) -> int:
    deadline = time.time() + max(1, timeout_min) * 60
    last_key = None
    run = gh.get_run(run_id)
    while True:
        status, conclusion = run.get("status"), run.get("conclusion")
        try:
            jobs = gh.list_jobs(run_id)
        except GitHubError:
            jobs = []
        total = len(jobs)
        done = sum(1 for j in jobs if j.get("status") == "completed")
        key = (status, conclusion, done, total)
        if key != last_key:
            stamp = datetime.now().strftime("%H:%M:%S")
            tail = f"  jobs {done}/{total}" if total else ""
            print(f"[{stamp}] run {run_id}: {status}{' -> ' + conclusion if conclusion else ''}{tail}  {run.get('html_url', '')}", flush=True)
            last_key = key
        if status == "completed":
            break
        if no_wait:
            print(f"Run {run_id} is still {status}. Resume with:  python tools/flr.py download {run_id}")
            return 2
        if time.time() >= deadline:
            eprint(f"Still running after {timeout_min} min. Resume later with:  python tools/flr.py download {run_id}")
            eprint(f"Run page: {run.get('html_url')}")
            return 3
        time.sleep(POLL_SECONDS)
        run = gh.get_run(run_id)

    if conclusion != "success":
        eprint(f"Run {run_id} finished with conclusion: {conclusion}")
        eprint("Failed jobs:")
        _report_failures(gh, run_id)
        eprint(f"Logs: {run.get('html_url')}")
        return 1

    files = _download_run_artifacts(gh, run_id, out_dir, all_artifacts)
    if files:
        print("\nDownloaded:", flush=True)
        for f in files:
            print(f"  {f}  ({(f.stat().st_size / 1e6):.2f} MB)")
    return 0


# --------------------------------------------------------------------------- #
# commands
# --------------------------------------------------------------------------- #

def _print_access(gh: GitHub):
    try:
        info = gh.repo_info()
        perms = info.get("permissions") or {}
        print(f"  repo {gh.repo}: ok  push={'yes' if perms.get('push') else 'NO'}  "
              f"private={'yes' if info.get('private') else 'no'}")
    except GitHubError as e:
        print(f"  repo {gh.repo}: {str(e).splitlines()[0]}")
        return
    try:
        wf = gh.workflow_info()
        print(f"  workflow {gh.workflow}: found  state={wf.get('state')}  id={wf.get('id')}")
    except GitHubError as e:
        print(f"  workflow {gh.workflow}: {str(e).splitlines()[0]}")


def cmd_login(args):
    via_clipboard = bool(getattr(args, "clipboard", False))
    if via_clipboard:
        token = _clipboard_get().strip()
        if not token:
            die("Clipboard is empty. Copy the PAT first (Ctrl+C), then run: python tools/flr.py login --clipboard")
    elif args.token_stdin:
        token = sys.stdin.read().strip()
    else:
        token = getpass.getpass("GitHub PAT (hidden, not echoed): ").strip()
    if not token:
        die("No token entered.")
    if any(c.isspace() for c in token):
        die("Token contains whitespace; copy it again cleanly.")
    print("Checking token with GitHub ...", flush=True)
    gh = GitHub(token, args.repo, args.workflow)
    try:
        me = gh.user()
    except GitHubError as e:
        die(f"Token rejected, nothing saved.\n{e}")
    scheme = save_token(token)
    where = "Windows DPAPI, bound to this Windows user" if scheme == "dpapi" else "Fernet key file (mode 600)"
    print(f"[ok] saved encrypted token ({scheme}: {where}) -> {token_store_path()}")
    if scheme == "dpapi":
        print(f"     embedded cache -> {_local_auth_path()}  (auto-loaded, gitignored, contains no readable PAT)")
    if via_clipboard and _clipboard_clear():
        print("     clipboard cleared.")
    print(f"     GitHub login: @{me.get('login')}   token: {mask_token(token)}")
    _print_access(gh)
    return 0


def cmd_whoami(args):
    token, source = load_token_ex()
    gh = GitHub(token, args.repo, args.workflow)
    me = gh.user()
    print(f"GitHub login : @{me.get('login')}")
    print(f"Token        : {mask_token(token)}  [{source}]")
    _print_access(gh)
    return 0


def cmd_logout(args):
    removed = []
    for q in (token_store_path(), _fernet_key_path(), _local_auth_path()):
        if q.exists():
            q.unlink()
            removed.append(str(q))
    if removed:
        print("[ok] removed " + ", ".join(removed))
    else:
        print("No stored token.")
    return 0


def _auto_commit_message(staged, paths):
    if paths:
        shown = ", ".join(paths[:4]) + ("..." if len(paths) > 4 else "")
        return f"Upload {shown}"
    shorts = sorted({p.split("/")[1] for p in staged if p.startswith("shorts/") and len(p.split("/")) > 2})
    if len(shorts) == 1:
        return f"Update short: {shorts[0]}"
    return f"Update render sources ({len(staged)} files)"


def _push_with_token(repo: str, branch: str, token: str):
    """git push over HTTPS with the PAT in a per-process env config value (never in argv, git config, or remote URL)."""
    basic = base64.b64encode(f"x-access-token:{token}".encode("utf-8")).decode("ascii")
    url = f"https://github.com/{repo}.git"
    env = os.environ.copy()
    n = int(env.get("GIT_CONFIG_COUNT") or 0)
    env["GIT_CONFIG_COUNT"] = str(n + 1)
    env[f"GIT_CONFIG_KEY_{n}"] = "http.https://github.com/.extraHeader"
    env[f"GIT_CONFIG_VALUE_{n}"] = f"Authorization: Basic {basic}"
    env["GIT_TERMINAL_PROMPT"] = "0"
    env.setdefault("GIT_ASKPASS", "echo")
    r = subprocess.run(
        ["git", "-C", str(REPO_ROOT), "-c", "credential.helper=", "push", url, f"HEAD:refs/heads/{branch}"],
        capture_output=True, text=True, encoding="utf-8", errors="replace", env=env,
    )
    if r.returncode != 0:
        err = (r.stderr or r.stdout or "").strip()
        low = err.lower()
        extra = ""
        if "workflow" in low and ("scope" in low or "permission" in low or "refusing" in low):
            extra = ("\n  hint: the PAT may not push .github/workflows changes -> fine-grained: Workflows Read and write; "
                     "classic: 'workflow' scope.")
        elif "non-fast-forward" in low or "fetch first" in low or "rejected" in low:
            extra = ("\n  hint: the remote has commits you don't have locally.\n"
                     "        Run `git pull --rebase --autostash`, then retry the upload.")
        elif "authentication failed" in low or "403" in low or "401" in low:
            extra = "\n  hint: token rejected for push -> run `python tools/flr.py login` "
            extra += "(fine-grained PAT needs Contents: Read and write on this repo)."
        die(f"git push failed:\n{err}{extra}")
    print(f"[ok] pushed HEAD -> {url} ({branch})")


def cmd_upload(args):
    branch = (args.branch or "").strip() or _current_branch()
    lines = [l for l in _git(["status", "--porcelain"]).stdout.splitlines() if l.strip()]
    if lines:
        print("Local changes:")
        for l in lines[:40]:
            print("  " + l)
        if len(lines) > 40:
            print(f"  ... and {len(lines) - 40} more")
    else:
        print("Working tree is clean.")

    if args.dry_run:
        staging = " ".join(args.paths) if args.paths else "-A"
        print(f"[dry-run] would: git add {staging} -> commit -> push HEAD:{branch} to {args.repo or detect_repo()} (nothing changed).")
        return 0

    token = load_token()
    gh = GitHub(token, args.repo, args.workflow)
    me = gh.user()
    print(f"GitHub: @{me.get('login')} -> {gh.repo} (branch {branch})")

    if args.no_commit:
        print("[i] --no-commit: pushing existing commits only.")
    elif lines:
        if args.paths:
            _git(["add", "--", *args.paths])
        else:
            _git(["add", "-A"])
        staged = [l for l in _git(["diff", "--cached", "--name-only"]).stdout.splitlines() if l.strip()]
        if staged:
            msg = (args.message or "").strip() or _auto_commit_message(staged, args.paths)
            _git(["commit", "-m", msg])
            print(f"[ok] committed {len(staged)} file(s): {msg}")
        else:
            print("[i] nothing staged to commit.")
    else:
        print("[i] nothing to commit.")

    _push_with_token(gh.repo, branch, token)

    local_sha = _git(["rev-parse", "HEAD"]).stdout.strip()
    try:
        remote = gh.req("GET", f"/repos/{gh.repo}/commits/{branch}").json()
        remote_sha = remote.get("sha", "")
        if remote_sha == local_sha:
            print(f"[ok] verified: {branch} @ {remote_sha[:10]}")
        else:
            print(f"[warn] remote {branch} is at {remote_sha[:10]} but local HEAD is {local_sha[:10]} (pushed elsewhere?).")
    except GitHubError as e:
        print(f"[warn] push done, verification failed: {e}")
    return 0


def _workflow_version_options(gh: GitHub, ref: str):
    """Read the `version` choice options out of the workflow file as it exists on `ref`."""
    try:
        r = gh.req("GET", f"/repos/{gh.repo}/contents/.github/workflows/{gh.workflow}?ref={ref}")
        content = base64.b64decode(r.json().get("content", "")).decode("utf-8", "replace")
    except Exception:
        return None
    found = []
    in_version = False
    in_options = False
    base_indent = None
    for ln in content.splitlines():
        stripped = ln.strip()
        indent = len(ln) - len(ln.lstrip())
        if not in_version:
            if stripped == "version:" and indent > 0:
                in_version = True
                base_indent = indent
            continue
        if stripped and indent <= base_indent:
            break  # left the version input block
        if stripped == "options:":
            in_options = True
            continue
        if in_options:
            m = re.match(r"^-\s*(.+?)\s*$", stripped)
            if m:
                found.append(m.group(1).strip("'\""))
            elif stripped and not stripped.startswith("-"):
                break
    return found or None


def _render_inputs(args, short: str) -> dict:
    inputs = {"short_dir": short, "version": args.version}
    if args.html_file:
        inputs["html_file"] = args.html_file
    if int(args.total_frames or 0) > 0:
        inputs["total_frames"] = str(int(args.total_frames))
    if int(args.chunks or 0) > 0:
        inputs["chunks"] = str(int(args.chunks))
    if args.output_name:
        inputs["output_name"] = args.output_name
    return inputs


def cmd_render(args):
    token = load_token()
    gh = GitHub(token, args.repo, args.workflow)
    short = _norm_short(args.short)
    ref = (args.ref or "").strip() or _current_branch()
    inputs = _render_inputs(args, short)

    opts = _workflow_version_options(gh, ref)
    if opts:
        if args.version not in opts:
            die(f"--version {args.version!r} is not offered by {gh.workflow} on '{ref}'.\n"
                f"  Options on that ref: {', '.join(opts)}\n"
                "  (If you changed the workflow locally, upload first:  python tools/flr.py upload)")
        print(f"Workflow {gh.workflow} on {ref}: version options = {', '.join(opts)}", flush=True)
    else:
        print(f"[warn] could not read the version options from {gh.workflow} on '{ref}'; dispatching as-is.", flush=True)

    t0 = (datetime.now(timezone.utc) - timedelta(seconds=10)).strftime("%Y-%m-%dT%H:%M:%SZ")
    print(f"Dispatching {gh.workflow} on {gh.repo} @ {ref}: " + ", ".join(f"{k}={v}" for k, v in inputs.items()), flush=True)
    gh.dispatch(inputs, ref)

    run = None
    for _ in range(30):
        runs = gh.list_runs(20)
        cands = [
            r for r in runs
            if r.get("event") == "workflow_dispatch"
            and r.get("head_branch") == ref
            and (r.get("created_at") or "") >= t0
        ]
        if cands:
            run = max(cands, key=lambda r: r.get("created_at") or "")
            break
        time.sleep(2)
    if not run:
        eprint(f"Dispatched, but no new run appeared within 60 s. Check: https://github.com/{gh.repo}/actions")
        return 4
    print(f"Run {run['id']} (#{run.get('run_number')}): {run.get('html_url')}", flush=True)
    if args.no_wait:
        return 0
    return wait_and_download(gh, run["id"], args.timeout, _out_dir(args), False, False)


def cmd_download(args):
    token = load_token()
    gh = GitHub(token, args.repo, args.workflow)
    return wait_and_download(gh, args.run_id, args.timeout, _out_dir(args), args.all_artifacts, args.no_wait)


def cmd_ship(args):
    rc = cmd_upload(args)
    if rc:
        return rc
    return cmd_render(args)


def cmd_runs(args):
    token = load_token()
    gh = GitHub(token, args.repo, args.workflow)
    runs = gh.list_runs(max(1, min(50, args.limit)))
    if not runs:
        print("No runs yet.")
        return 0
    print(f"{'RUN_ID':<12} {'STATUS':<12} {'CONCLUSION':<12} {'CREATED (UTC)':<21} {'BRANCH':<12} URL")
    for r in runs[:args.limit]:
        print(f"{r['id']:<12} {str(r.get('status')):<12} {str(r.get('conclusion') or '-'):<12} "
              f"{str(r.get('created_at', ''))[:19]:<21} {str(r.get('head_branch'))[:12]:<12} {r.get('html_url')}")
    return 0


# --------------------------------------------------------------------------- #
# CLI
# --------------------------------------------------------------------------- #

def _common_parent():
    p = argparse.ArgumentParser(add_help=False)
    p.add_argument("--repo", default=None, help=f"owner/name (default: origin remote or {DEFAULT_REPO})")
    p.add_argument("--workflow", default=DEFAULT_WORKFLOW, help=f"workflow file name (default: {DEFAULT_WORKFLOW})")
    return p


def _add_upload_args(p):
    p.add_argument("-m", "--message", default="", help="commit message (default: auto)")
    p.add_argument("--paths", nargs="*", default=None, help="only stage these paths (default: all changes, .gitignore respected)")
    p.add_argument("--no-commit", action="store_true", help="push existing commits without creating a new commit")
    p.add_argument("--branch", default="", help="target branch (default: current branch)")
    p.add_argument("--dry-run", action="store_true", help="show what would be committed/pushed; no API calls, no changes")


def _add_render_args(p):
    p.add_argument("--version", default="Rick Version", metavar="VERSION",
                   help="character style, e.g. 'Rick Version', 'Kaya Pala Version', 'Mashaket Version' "
                        "(validated against the workflow on the ref; default: Rick Version)")
    p.add_argument("--chunks", type=int, default=0, help="parallel chunks 1-64 (0 = short.json default)")
    p.add_argument("--total-frames", type=int, default=0, help="override total frames (0 = short.json)")
    p.add_argument("--html-file", default="", help="override html file inside the short folder")
    p.add_argument("--output-name", default="", help="override output MP4 filename")
    p.add_argument("--ref", default="", help="git ref to run on (default: current branch)")
    p.add_argument("--timeout", type=int, default=90, help="minutes to wait for the run (default: 90)")
    p.add_argument("--out", default="", help="download folder (default: <repo>/out)")
    p.add_argument("--no-wait", action="store_true", help="dispatch only; do not wait for the run")


def build_parser():
    common = _common_parent()
    ap = argparse.ArgumentParser(
        prog="flr.py",
        description=__doc__,
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    sub = ap.add_subparsers(dest="cmd", required=True)

    p = sub.add_parser("login", parents=[common], help="store a GitHub PAT encrypted for this OS user")
    p.add_argument("--token-stdin", action="store_true", help="read the token from stdin instead of a hidden prompt")
    p.add_argument("--clipboard", action="store_true",
                   help="read the PAT from the Windows clipboard (copy it with Ctrl+C first), then clear the clipboard")
    p.set_defaults(func=cmd_login)

    p = sub.add_parser("whoami", parents=[common], help="show masked token, repo access and workflow")
    p.set_defaults(func=cmd_whoami)

    p = sub.add_parser("logout", parents=[common], help="delete the stored encrypted token")
    p.set_defaults(func=cmd_logout)

    p = sub.add_parser("upload", parents=[common], help="commit local changes and push to GitHub with the encrypted PAT")
    _add_upload_args(p)
    p.set_defaults(func=cmd_upload)

    p = sub.add_parser("render", parents=[common], help="dispatch render-short.yml, wait, download the final MP4")
    p.add_argument("short", help="short folder under shorts/ (e.g. taho_v6, ep1)")
    _add_render_args(p)
    p.set_defaults(func=cmd_render)

    p = sub.add_parser("download", parents=[common], help="wait for a run and download its final MP4 artifact")
    p.add_argument("run_id", type=int)
    p.add_argument("--timeout", type=int, default=90, help="minutes to wait for the run (default: 90)")
    p.add_argument("--out", default="", help="download folder (default: <repo>/out)")
    p.add_argument("--all", dest="all_artifacts", action="store_true", help="download chunk-* artifacts too")
    p.add_argument("--no-wait", action="store_true", help="do not wait if the run is still going")
    p.set_defaults(func=cmd_download)

    p = sub.add_parser("ship", parents=[common], help="upload + render + download in one command")
    p.add_argument("short", help="short folder under shorts/ (e.g. taho_v6, ep1)")
    _add_upload_args(p)
    _add_render_args(p)
    p.set_defaults(func=cmd_ship)

    p = sub.add_parser("runs", parents=[common], help="list recent runs of the render workflow")
    p.add_argument("--limit", type=int, default=10)
    p.set_defaults(func=cmd_runs)

    return ap


def main(argv=None):
    ap = build_parser()
    args = ap.parse_args(argv)
    return args.func(args) or 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except GitHubError as e:
        eprint("ERROR: " + str(e))
        sys.exit(1)
    except KeyboardInterrupt:
        eprint("Interrupted.")
        sys.exit(130)
