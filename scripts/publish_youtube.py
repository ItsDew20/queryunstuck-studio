#!/usr/bin/env python3
"""Upload an approved piece to YouTube as a Short.

Usage:
  python scripts/publish_youtube.py content/<id>          # dry run unless DRY_RUN=false
  python scripts/publish_youtube.py content/<id> --live   # really upload

Flow (YouTube Data API v3): refresh token -> resumable videos.insert.
https://developers.google.com/youtube/v3/guides/using_resumable_upload_protocol
Title, description and tags come from youtube.md; thumbnail.cover_url, if set, is sent as the
thumbnail (YouTube may refuse it for Shorts; the upload still stands). Same refusals as publish_instagram.py.
"""
import argparse
import json
import re
import sys
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

import requests

from publish_instagram import ROOT, blockers, load_env

API = "https://www.googleapis.com/youtube/v3"
CATEGORY_EDUCATION = "27"


def section(text: str, name: str) -> str:
    m = re.search(rf"^## {name}\n(.*?)(?=^## |\Z)", text, re.M | re.S)
    return m.group(1).strip() if m else ""


def access_token(env: dict[str, str]) -> str:
    body = requests.post("https://oauth2.googleapis.com/token", timeout=30, data={
        "client_id": env["YT_CLIENT_ID"], "client_secret": env["YT_CLIENT_SECRET"],
        "refresh_token": env["YT_REFRESH_TOKEN"], "grant_type": "refresh_token"}).json()
    if "access_token" not in body:
        raise RuntimeError(f"token refresh failed: {body.get('error_description', body.get('error'))}")
    return body["access_token"]


def check(r: requests.Response) -> requests.Response:
    if r.status_code >= 400:
        raise RuntimeError(f"{r.request.method} {r.status_code}: {r.json().get('error', {}).get('message')}")
    return r


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("piece", type=Path)
    ap.add_argument("--live", action="store_true", help="really upload (otherwise dry run unless DRY_RUN=false)")
    args = ap.parse_args()

    matches = [args.piece] if (args.piece / "spec.json").exists() else sorted((ROOT / "content").glob(f"{args.piece.name}*"))
    if not matches:
        print(f"no piece at {args.piece}", file=sys.stderr)
        return 1
    piece = matches[0]
    spec_path = piece / "spec.json"
    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    env = load_env()

    copy = (piece / "youtube.md").read_text(encoding="utf-8")
    title = re.sub(r"^\d+\.\s*", "", section(copy, "title_options").split("\n")[0])
    settings = spec.get("publish", {}).get("youtube_short", {})
    body = {"snippet": {"title": title, "description": section(copy, "description"),
                        "tags": [t.strip() for t in section(copy, "tags").split(",") if t.strip()],
                        "categoryId": CATEGORY_EDUCATION},
            "status": {"privacyStatus": settings.get("privacy", "public"), "selfDeclaredMadeForKids": False}}
    url = spec.get("render", {}).get("reel_url")

    problems = blockers(piece, spec, "youtube_short")
    if any(c in title + body["snippet"]["description"] for c in "<>"):
        problems.append("title or description contains < or >, which YouTube rejects")
    if not 0 < len(title) <= 100:
        problems.append(f"title must be 1-100 characters, is {len(title)}")
    video = requests.get(url, timeout=120) if url else None
    if video is None or video.status_code != 200:
        problems.append(f"render.reel_url is not reachable: {url}")

    cover_url = spec.get("thumbnail", {}).get("cover_url")
    cover = requests.get(cover_url, timeout=60) if cover_url else None
    if cover is not None and (cover.status_code != 200 or len(cover.content) > 2 * 1024 * 1024):
        problems.append(f"thumbnail.cover_url must be reachable and at most 2 MB: {cover_url}")

    token = None
    if env.get("YT_REFRESH_TOKEN"):
        token = access_token(env)
        auth = {"Authorization": f"Bearer {token}"}
        channel = check(requests.get(f"{API}/channels", headers=auth, timeout=30,
                                     params={"part": "snippet,contentDetails", "mine": "true"})).json()["items"][0]
        print(f"channel: {channel['snippet']['title']}")
        uploads = requests.get(f"{API}/playlistItems", headers=auth, timeout=30, params={
            "part": "snippet", "playlistId": channel["contentDetails"]["relatedPlaylists"]["uploads"], "maxResults": 50})
        for item in uploads.json().get("items", []):
            if item["snippet"]["title"] == title:
                problems.append(f"a video with this title already exists: {item['snippet']['resourceId']['videoId']}")
    else:
        problems.append("YT_REFRESH_TOKEN is empty: run scripts/youtube_auth.py")

    live = args.live or env.get("DRY_RUN", "").lower() == "false"
    print(json.dumps(body, indent=2, ensure_ascii=False))
    print(f"thumbnail: {cover_url or 'none (YouTube picks a frame)'}")
    if problems:
        print("blocked:\n  - " + "\n  - ".join(problems))
    if not live:
        print("DRY RUN: nothing was sent to YouTube.")
    if problems or not live:
        return 1 if problems else 0

    start = check(requests.post("https://www.googleapis.com/upload/youtube/v3/videos", timeout=60,
                                params={"uploadType": "resumable", "part": "snippet,status"},
                                headers={"Authorization": f"Bearer {token}", "X-Upload-Content-Type": "video/mp4",
                                         "X-Upload-Content-Length": str(len(video.content))}, json=body))
    # Not retried: a lost response here could otherwise upload twice.
    done = check(requests.put(start.headers["Location"], data=video.content, timeout=600,
                              headers={"Content-Type": "video/mp4"})).json()
    now = datetime.now(ZoneInfo("Asia/Kolkata")).isoformat(timespec="seconds")
    spec.setdefault("publish", {}).setdefault("youtube_short", {}).update({"post_id": done["id"], "published_at": now})
    spec["status"] = "published"
    spec["history"].append({"at": now, "agent": "publisher", "action": "published to YouTube",
                            "note": f"video id {done['id']}, privacy {done.get('status', {}).get('privacyStatus')}"})
    spec_path.write_text(json.dumps(spec, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"published: https://youtube.com/shorts/{done['id']} ({done.get('status', {}).get('privacyStatus')})")
    if cover is not None:
        # After the record is saved: a refused thumbnail must not look like a failed upload.
        try:
            check(requests.post("https://www.googleapis.com/upload/youtube/v3/thumbnails/set", timeout=60,
                                params={"videoId": done["id"], "uploadType": "media"}, data=cover.content,
                                headers={"Authorization": f"Bearer {token}",
                                         "Content-Type": cover.headers.get("Content-Type", "image/jpeg")}))
            print("thumbnail set")
        except (RuntimeError, ValueError, requests.RequestException) as e:
            print(f"warning: video is up, but the thumbnail was not set: {e}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (RuntimeError, requests.RequestException) as e:
        print(f"ERROR: {e}", file=sys.stderr)
        sys.exit(1)
