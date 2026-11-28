# Credential Rotation Checklist (Phase 1 — 2026-11-28)

The following credentials were committed in plain text to the repository.
They must be rotated **immediately** before resuming development or deployment.

---

## ⚠️ 1. MongoDB Atlas

**What was exposed:** Connection URI including username and password.

```
Cluster: cluster0.leqingr.mongodb.net
Database user: nssmjcet_db_user
```

**Action required (you, in Atlas console):**
- [ ] Log in to MongoDB Atlas → Database Access.
- [ ] Select user `nssmjcet_db_user` → Edit → Generate a new password.
- [ ] Copy the new connection URI and place it in your secure secret manager.
- [ ] Set `MONGODB_URI` in your production hosting environment to the new URI.
- [ ] For local development, set `MONGODB_URI_DEV` to a **local or dev Atlas cluster URI**.
- [ ] Verify no other systems use the old password before revoking it.
- [ ] Optionally: create a separate Atlas user with read-only access for dev.

---

## ⚠️ 2. Firebase API Key

**What was exposed:** Client API key (public by design, but must be restricted).

```
Project: youthparliament-c30f5
API key: (now REDACTED in .env)
```

**Action required (you, in Firebase / Google Cloud console):**
- [ ] Go to Google Cloud Console → APIs & Services → Credentials.
- [ ] Find the browser key for `youthparliament-c30f5`.
- [ ] Add **HTTP referrer restrictions**: `https://www.ydsnssmjcet.in/*` and `https://ydsnssmjcet.in/*`.
- [ ] Add **API restrictions**: limit to `Identity Toolkit API` only.
- [ ] In Firebase console → Authentication → Settings → Authorized domains: ensure only your production domain is listed (remove `localhost` for production keys).
- [ ] Copy the (unchanged or regenerated) key into your `.env` file as:
  - `VITE_FIREBASE_API_KEY=<key>` (browser)
  - `FIREBASE_API_KEY=<key>` (server auth helper)

> Note: Firebase client API keys are intentionally public per Firebase's
> architecture. The restrictions above make the key usable only from your
> domain, mitigating misuse.

---

## ✅ 3. After rotation

- [ ] Place all fresh credentials in your hosting provider's secret manager (not in `.env` committed to git).
- [ ] Copy `.env.example` to `.env` locally and fill in fresh values.
- [ ] Run `npm run dev` and verify the app connects to the **dev** database.
- [ ] Confirm that `MONGODB_URI_DEV` points to a local or Atlas dev cluster (not production).
- [ ] Run the registration flow with a test email and confirm the application is written to the dev database only.

---

**This file is safe to commit** — it contains no secrets.
