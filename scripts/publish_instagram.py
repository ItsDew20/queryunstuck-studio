#!/usr/bin/env python3
"""Publish an approved piece to Instagram as a Reel.

Usage:
  python scripts/publish_instagram.py content/<id>          # dry run unless DRY_RUN=false
  python scripts/publish_instagram.py content/<id> --live   # really post

Flow (Instagram Platform content publishing, Instagram Login): create a REELS container from
render.reel_url (cover: thumbnail.cover_url if set, else the frame at thumbnail.frame) -> poll status_code until FINISHED -> media_publish.
https://developers.facebook.com/docs/instagram-platform/content-publishing

Refuses unless on `main`, status is approved/scheduled, factcheck and QA pass, scheduled_for is
due and there is no post_id yet. Credentials come from the environment or .env. Exit 1 on refusal
or failure.
"""
import argparse
import json
import os
import re
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

import requests

ROOT = Path(__file__).resolve().parent.parent
REQUIRED = ["IG_USER_ID", "IG_ACCESS_TOKEN", "META_GRAPH_VERSION"]
POLL_SEC, POLL_MAX = 15, 40  # up to 10 minutes


def load_env() -> dict[str, str]:
    env: dict[str, str] = {}
    dotenv = ROOT / ".env"
    if dotenv.exists():
        for line in dotenv.read_text(encoding="utf-8").splitlines():
            m = re.match(r"\s*([A-Z0-9_]+)\s*=\s*(.*)", line)
            if m:
                env[m.group(1)] = m.group(2).split("#")[0].strip().strip('"').strip("'")
    env.update({k: v.strip() if k != "META_GRAPH_VERSION" else v.split("#")[0].strip() for k, v in os.environ.items() if (k in REQUIRED + ["DRY_RUN"] or k.startswith("YT_")) and v})
    return env


def parse_caption(path: Path) -> tuple[str, str | None]:
    """caption.md may start with 'audio_name: X', which is a parameter and not caption text."""
    text = path.read_text(encoding="utf-8").strip()
    m = re.match(r"audio_name:\s*(.+)\n", text)
    if m:
        return text[m.end():].strip(), m.group(1).strip()
    return text, None


def verdict(path: Path, label: str) -> str | None:
    found = re.findall(rf"^{label}:\s*(\w+)", path.read_text(encoding="utf-8"), re.M) if path.exists() else []
    return found[-1] if found else None


def blockers(piece: Path, spec: dict, platform: str = "instagram") -> list[str]:
    out = []
    branch = subprocess.check_output(["git", "branch", "--show-current"], cwd=ROOT, text=True).strip()
    if branch != "main":
        out.append(f"on branch '{branch}', not main")
    # "published" means another platform already went out; post_id below stops a repeat on this one.
    if spec.get("status") not in ("approved", "scheduled", "published"):
        out.append(f"status is '{spec.get('status')}', not approved/scheduled")
    if verdict(piece / "factcheck.md", "VERDICT") != "PASS":
        out.append("factcheck.md is not VERDICT: PASS")
    if verdict(piece / "qa.md", "QA") != "PASS":
        out.append("qa.md is not QA: PASS")
    due = spec.get("scheduled_for")
    if due and datetime.fromisoformat(due) > datetime.now(ZoneInfo("Asia/Kolkata")):
        out.append(f"scheduled_for {due} is in the future")
    if spec.get("publish", {}).get(platform, {}).get("post_id"):
        out.append(f"already has publish.{platform}.post_id")
    return out


class Graph:
    def __init__(self, env: dict[str, str]):
        self.base = f"https://graph.instagram.com/{env['META_GRAPH_VERSION']}"
        # Header, not query string, so the token never appears in a URL or error message.
        self.headers = {"Authorization": f"Bearer {env['IG_ACCESS_TOKEN']}"}

    def call(self, method: str, path: str, **params) -> dict:
        r = requests.request(method, f"{self.base}/{path}", headers=self.headers, timeout=60,
                             **({"params": params} if method == "GET" else {"data": params}))
        body = r.json()
        if r.status_code >= 400 or "error" in body:
            raise RuntimeError(f"{method} {path}: {body.get('error', {}).get('message', r.status_code)}")
        return body


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("piece", type=Path)
    ap.add_argument("--live", action="store_true", help="really post (otherwise dry run unless DRY_RUN=false)")
    args = ap.parse_args()

    matches = [args.piece] if (args.piece / "spec.json").exists() else sorted((ROOT / "content").glob(f"{args.piece.name}*"))
    if not matches:
        print(f"no piece at {args.piece}", file=sys.stderr)
        return 1
    piece = matches[0]
    spec_path = piece / "spec.json"
    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    env = load_env()
    missing = [k for k in REQUIRED if not env.get(k)]
    if missing:
        print(f"missing credentials: {', '.join(missing)}", file=sys.stderr)
        return 1

    url = spec.get("render", {}).get("reel_url")
    caption, audio_name = parse_caption(piece / "caption.md")
    cover_frame = spec.get("thumbnail", {}).get("frame", 0)
    params = {"media_type": "REELS", "video_url": url, "caption": caption,
              "share_to_feed": "true", "thumb_offset": int(cover_frame / 30 * 1000)}
    if audio_name:
        params["audio_name"] = audio_name
    cover_url = spec.get("thumbnail", {}).get("cover_url")
    if cover_url:
        params["cover_url"] = cover_url
        del params["thumb_offset"]

    problems = blockers(piece, spec)
    head = requests.head(url, timeout=30) if url else None
    if head is None or head.status_code != 200:
        problems.append(f"render.reel_url is not reachable: {url}")

    if cover_url and requests.head(cover_url, timeout=30).status_code != 200:
        problems.append(f"thumbnail.cover_url is not reachable: {cover_url}")

    graph = Graph(env)
    account = graph.call("GET", "me", fields="user_id,username")
    recent = graph.call("GET", f"{env['IG_USER_ID']}/media", fields="caption,permalink", limit=50)
    for m in recent.get("data", []):
        if (m.get("caption") or "").strip() == caption:
            problems.append(f"a post with this caption already exists: {m.get('permalink')}")

    live = args.live or env.get("DRY_RUN", "").lower() == "false"
    print(f"account: @{account.get('username')}")
    print(json.dumps(params, indent=2, ensure_ascii=False))
    if problems:
        print("blocked:\n  - " + "\n  - ".join(problems))
    if not live:
        print("DRY RUN: nothing was sent to Instagram.")
        return 1 if problems else 0
    if problems:
        return 1

    container = graph.call("POST", f"{env['IG_USER_ID']}/media", **params)["id"]
    for _ in range(POLL_MAX):
        status = graph.call("GET", container, fields="status_code,status")
        if status.get("status_code") == "FINISHED":
            break
        if status.get("status_code") in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"container {container}: {status.get('status')}")
        time.sleep(POLL_SEC)
    else:
        raise RuntimeError(f"container {container} was not ready after {POLL_SEC * POLL_MAX} s")

    # Not retried: a lost response here could otherwise post twice.
    post_id = graph.call("POST", f"{env['IG_USER_ID']}/media_publish", creation_id=container)["id"]
    now = datetime.now(ZoneInfo("Asia/Kolkata")).isoformat(timespec="seconds")
    record = spec.setdefault("publish", {}).setdefault("instagram", {})
    record.update({"post_id": post_id, "published_at": now})
    spec["status"] = "published"
    spec["history"].append({"at": now, "agent": "publisher", "action": "published to Instagram",
                            "note": f"post_id {post_id}"})
    spec_path.write_text(json.dumps(spec, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"published: post_id {post_id}")
    try:
        print(graph.call("GET", post_id, fields="permalink").get("permalink"))
    except RuntimeError as e:
        print(f"permalink lookup failed: {e}")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (RuntimeError, requests.RequestException) as e:
        print(f"ERROR: {e}", file=sys.stderr)
        sys.exit(1)
