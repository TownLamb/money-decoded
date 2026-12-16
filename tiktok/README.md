# TikTok drafts

Videos are sent to the Money Decoded TikTok **drafts** by `.github/workflows/tiktok.yml`.
TikTok then sends a notification; open it, paste the caption and tap Post.

- Queue a video: add `tiktok/queue/<name>.json` with `{"video": "videos/<file>.mp4", "caption": "..."}` and push.
- After upload the file moves to `tiktok/posted/` with TikTok's result.
- Sign-in: `tiktok/auth/refresh.enc` (encrypted). A new sign-in code goes in `tiktok/auth/code.txt`.
- At most 5 unposted drafts per 24 hours (TikTok limit).
