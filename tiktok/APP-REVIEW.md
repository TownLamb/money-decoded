# TikTok app review – Money Decoded Publisher

## Products and scopes to submit
- Login Kit – scope `user.info.basic`
- Content Posting API – Upload to TikTok (drafts) – scope `video.upload`
- Direct Post: OFF. No other scopes.

## "Explain how each product and scope works" (paste this)

Money Decoded Publisher is the publishing tool for the Money Decoded creator account, which makes original short explainer videos about how money and companies work. Website: townlamb.github.io/money-decoded

Login Kit + user.info.basic: on our website the creator taps "Connect TikTok account", signs in with TikTok and approves access. Our callback page receives the authorization code, and our server-side publishing job exchanges it for tokens. We use user.info.basic only to show the connected account (display name and avatar) on our dashboard.

Content Posting API + video.upload: when a video is finished, our publishing job uploads the video file (FILE_UPLOAD) to the creator's TikTok inbox as a draft and checks its status, which the dashboard shows. TikTok notifies the creator, who opens the draft, edits it, adds the caption and posts it in TikTok's editor. We do not access other users' data.

## Demo video (record on the phone, sandbox app, logged in as @moneydecoded)

Clip 1 – Connect (about 60 seconds)
1. Start screen recording. Open Safari at https://townlamb.github.io/money-decoded/ and scroll slowly through "How it works".
2. Tap **Connect TikTok account**. Pause on TikTok's screen so the app name and permissions are readable. Tap **Authorize**.
3. The "TikTok connected" page appears. Tap **Copy code**. Stop recording.
4. Send the code to Claude. Claude queues the demo video.

Clip 2 – Upload and post (about 60 seconds, start about 2 minutes after sending the code)
1. Start recording. Open https://townlamb.github.io/money-decoded/dashboard.html: the connected account and the new video marked "Sent to TikTok drafts".
2. Open TikTok and show where the draft arrives (Inbox notification / drafts), open it, add the caption and post (or save) it.
3. Stop recording.

Upload both clips (mp4/mov, under 50 MB each) in the App review section, with the text above, then Submit for review.
