#!/usr/bin/env python3
"""One-time sign-in: get a YouTube refresh token and save it to .env.

Usage: python scripts/youtube_auth.py
Opens Google's consent page; sign in and pick the QueryUnstuck channel. The token is written to
YT_REFRESH_TOKEN in .env and never printed. The OAuth client must allow a loopback redirect
(client type "Desktop app", or a web client with http://localhost:8765/ registered).
https://developers.google.com/identity/protocols/oauth2/native-app
"""
import re
import secrets
import sys
import urllib.parse
import webbrowser
from http.server import BaseHTTPRequestHandler, HTTPServer

import requests

from publish_instagram import ROOT, load_env

PORT = 8765
REDIRECT = f"http://localhost:{PORT}/"
SCOPES = "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly"


def main() -> int:
    env = load_env()
    state = secrets.token_urlsafe(16)
    result: dict[str, str] = {}

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            result.update(urllib.parse.parse_qsl(urllib.parse.urlparse(self.path).query))
            self.send_response(200)
            self.end_headers()
            self.wfile.write(b"Done. You can close this tab.")

        def log_message(self, *args):  # the request line carries the auth code
            pass

    url = "https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode({
        "client_id": env["YT_CLIENT_ID"], "redirect_uri": REDIRECT, "response_type": "code",
        "scope": SCOPES, "access_type": "offline", "prompt": "consent", "state": state})
    server = HTTPServer(("localhost", PORT), Handler)
    print(f"Opening your browser. If it doesn't open, visit:\n{url}")
    webbrowser.open(url)
    while "code" not in result and "error" not in result:
        server.handle_request()
    if result.get("state") != state or "code" not in result:
        print(f"sign-in failed: {result.get('error', 'state mismatch')}", file=sys.stderr)
        return 1

    token = requests.post("https://oauth2.googleapis.com/token", timeout=30, data={
        "client_id": env["YT_CLIENT_ID"], "client_secret": env["YT_CLIENT_SECRET"], "code": result["code"],
        "redirect_uri": REDIRECT, "grant_type": "authorization_code"}).json()
    if "refresh_token" not in token:
        print(f"no refresh token: {token.get('error_description', token.get('error'))}", file=sys.stderr)
        return 1
    dotenv = ROOT / ".env"
    text = dotenv.read_text(encoding="utf-8")
    line = f"YT_REFRESH_TOKEN={token['refresh_token']}"
    text, n = re.subn(r"^YT_REFRESH_TOKEN=.*$", lambda _: line, text, flags=re.M)
    dotenv.write_text(text if n else f"{text.rstrip()}\n{line}\n", encoding="utf-8")
    print("Saved YT_REFRESH_TOKEN to .env")
    return 0


if __name__ == "__main__":
    sys.exit(main())
