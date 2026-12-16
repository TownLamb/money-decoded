#!/usr/bin/env python3
"""Upload queued Money Decoded videos to the TikTok account's drafts (inbox).

Runs in GitHub Actions. Needs the repo secrets TIKTOK_CLIENT_KEY and
TIKTOK_CLIENT_SECRET.

Files:
  tiktok/auth/code.txt     one-time sign-in code (deleted after use)
  tiktok/auth/refresh.enc  refresh token, encrypted with the client secret
  tiktok/queue/*.json      {"video": "videos/x.mp4", "caption": "..."}
  tiktok/posted/*.json     queue files after upload, with the result added
"""
import json
import os
import pathlib
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

API = "https://open.tiktokapis.com"
REDIRECT_URI = "https://townlamb.github.io/money-decoded/callback.html"
ROOT = pathlib.Path(__file__).resolve().parent.parent
AUTH = ROOT / "tiktok" / "auth"
QUEUE = ROOT / "tiktok" / "queue"
POSTED = ROOT / "tiktok" / "posted"

KEY = os.environ.get("TIKTOK_CLIENT_KEY", "").strip()
SECRET = os.environ.get("TIKTOK_CLIENT_SECRET", "").strip()
if not KEY or not SECRET:
    sys.exit("Missing GitHub secrets TIKTOK_CLIENT_KEY / TIKTOK_CLIENT_SECRET "
             "(Settings > Secrets and variables > Actions > Repository secrets).")


def http(method, url, data=None, headers=None, raw=None):
    headers = dict(headers or {})
    body = raw
    if data is not None:
        if headers.get("Content-Type") == "application/x-www-form-urlencoded":
            body = urllib.parse.urlencode(data).encode()
        else:
            headers["Content-Type"] = "application/json; charset=UTF-8"
            body = json.dumps(data).encode()
    req = urllib.request.Request(url, data=body, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            text = r.read().decode() or "{}"
            status = r.status
    except urllib.error.HTTPError as e:
        text = e.read().decode() or "{}"
        status = e.code
    try:
        out = json.loads(text)
    except json.JSONDecodeError:
        out = {"raw": text}
    return status, out


def crypt(args, data):
    return subprocess.run(
        ["openssl", "enc", "-aes-256-cbc", "-pbkdf2", "-a", "-A", *args, "-pass", "env:TIKTOK_CLIENT_SECRET"],
        input=data, capture_output=True, check=True,
    ).stdout


def token_request(params):
    params = {"client_key": KEY, "client_secret": SECRET, **params}
    status, out = http(
        "POST", f"{API}/v2/oauth/token/", data=params,
        headers={"Content-Type": "application/x-www-form-urlencoded", "Cache-Control": "no-cache"},
    )
    if "access_token" not in out:
        safe = {k: v for k, v in out.items() if "token" not in k}
        sys.exit(f"Token request failed ({status}): {safe}")
    return out


def get_access_token():
    code_file = AUTH / "code.txt"
    enc_file = AUTH / "refresh.enc"
    if code_file.exists() and code_file.read_text().strip():
        code = urllib.parse.unquote(code_file.read_text().strip())
        tok = token_request({"code": code, "grant_type": "authorization_code", "redirect_uri": REDIRECT_URI})
        code_file.unlink()
        print("Signed in with the new code.")
    elif enc_file.exists():
        refresh = crypt(["-d"], enc_file.read_bytes()).decode().strip()
        tok = token_request({"grant_type": "refresh_token", "refresh_token": refresh})
    else:
        sys.exit("Not signed in yet: add tiktok/auth/code.txt with a sign-in code.")
    # TikTok can hand back a new refresh token; always store the latest one.
    enc_file.write_bytes(crypt(["-e", "-salt"], tok["refresh_token"].encode()))
    days = int(tok.get("refresh_expires_in", 0)) // 86400
    print(f"Access token ok. Scopes: {tok.get('scope')}. Refresh token valid ~{days} days.")
    return tok["access_token"]


def upload(token, video_path):
    data = video_path.read_bytes()
    size = len(data)
    # TikTok: one chunk up to 64 MB; otherwise 5-64 MB chunks, last one takes the remainder.
    chunk = size if size <= 64_000_000 else 20_000_000
    count = size // chunk
    auth = {"Authorization": f"Bearer {token}"}
    status, out = http("POST", f"{API}/v2/post/publish/inbox/video/init/", headers=auth, data={
        "source_info": {"source": "FILE_UPLOAD", "video_size": size, "chunk_size": chunk, "total_chunk_count": count},
    })
    if out.get("error", {}).get("code") not in ("ok", None) or "data" not in out:
        raise RuntimeError(f"init failed ({status}): {out}")
    publish_id = out["data"]["publish_id"]
    upload_url = out["data"]["upload_url"]
    for i in range(count):
        start = i * chunk
        end = size if i == count - 1 else start + chunk
        status, resp = http("PUT", upload_url, raw=data[start:end], headers={
            "Content-Type": "video/mp4",
            "Content-Length": str(end - start),
            "Content-Range": f"bytes {start}-{end - 1}/{size}",
        })
        if status not in (200, 201, 206):
            raise RuntimeError(f"upload chunk {i + 1}/{count} failed ({status}): {resp}")
    final = {}
    for _ in range(30):
        time.sleep(10)
        _, final = http("POST", f"{API}/v2/post/publish/status/fetch/", headers=auth, data={"publish_id": publish_id})
        st = final.get("data", {}).get("status")
        print(f"  status: {st}")
        if st in ("SEND_TO_USER_INBOX", "PUBLISH_COMPLETE", "FAILED"):
            break
    return publish_id, final.get("data", {})


def check_posted(token):
    """Refresh the status of every sent video and write tiktok/status.json for the dashboard."""
    auth = {"Authorization": f"Bearer {token}"}
    status, out = http("GET", f"{API}/v2/user/info/?fields=open_id,display_name,avatar_url", headers=auth)
    user = out.get("data", {}).get("user", {})
    print(f"ACCOUNT: {user.get('display_name')}")
    videos = []
    for item in sorted(POSTED.glob("*.json")):
        job = json.loads(item.read_text())
        if "publish_id" not in job:
            continue
        _, out = http("POST", f"{API}/v2/post/publish/status/fetch/", headers=auth, data={"publish_id": job["publish_id"]})
        if out.get("data"):
            job["result"] = out["data"]
            item.write_text(json.dumps(job, indent=2) + "\n")
        print(f"STATUS {item.name}: {json.dumps(out)}")
        videos.append({k: job.get(k) for k in ("video", "caption", "uploaded_at", "result")})
    for item in sorted(QUEUE.glob("*.json")):
        job = json.loads(item.read_text())
        videos.append({"video": job.get("video"), "caption": job.get("caption"), "result": {"status": "QUEUED"}})
    (ROOT / "tiktok" / "status.json").write_text(json.dumps({
        "account": {"display_name": user.get("display_name"), "avatar_url": user.get("avatar_url")},
        "checked_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "videos": videos,
    }, indent=2) + "\n")


def main():
    token = get_access_token()
    if os.environ.get("CHECK_ONLY") or (ROOT / "tiktok" / "check.txt").exists():
        (ROOT / "tiktok" / "check.txt").unlink(missing_ok=True)
        check_posted(token)
        return
    items = sorted(p for p in QUEUE.glob("*.json"))
    if not items:
        print("Queue empty.")
    failed = False
    for item in items:
        job = json.loads(item.read_text())
        video = ROOT / job["video"]
        print(f"Uploading {job['video']} ...")
        try:
            publish_id, result = upload(token, video)
        except Exception as e:  # keep the item queued so the next run retries
            print(f"  ERROR: {e}")
            failed = True
            continue
        job["publish_id"] = publish_id
        job["result"] = result
        job["uploaded_at"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        (POSTED / item.name).write_text(json.dumps(job, indent=2) + "\n")
        item.unlink()
        if result.get("status") == "FAILED":
            failed = True
            print(f"  TikTok reported FAILED: {result}")
        else:
            print("  Sent to TikTok drafts. Caption to paste:\n" + job.get("caption", ""))
    check_posted(token)
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    main()
