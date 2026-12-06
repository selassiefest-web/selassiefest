# Daily start (Stephen's routine; written Dec 6, 2026)

Full path: C:\Users\mkepr\Documents\GitHub\selassiefest\DAILY-START.md

## The whole routine is one double-click
1. **Morning, FIRST and only:** double-click `C:\Users\mkepr\Documents\GitHub\selassiefest\cl_Start_deepreview.bat`.
   Wait for the preflight to finish; it fixes what it can by itself, in this order:
   one-session check, account, Chrome, git, Supabase, **mail catch-up** (if the hourly sorter or the 10 AM / 10 PM export is stale
   because the PC was asleep, it runs the Windows task now and waits), stray .eml in Downloads, **mail audit** (every .eml in BOB by two methods,
   SHA-256 inventory, MISSING alarm), **vault copy**, **Windows write-protection** of all saved mail.
   Then Claude starts with `cl_Start_deepreview.md` loaded and gives the total report (read-only). Approve its change sets; it applies them.
2. **Later, for each separate work session:** double-click `C:\Users\mkepr\Documents\GitHub\selassiefest\cl_start_claudeChrome.bat`
   (same preflight; it loads the newest `Claude outputs\restart-prompt-*.md`). Switches: `-Resume` continue the last chat, `-NoPrompt` start empty,
   `-AcceptEdits`. Close the morning window first: ONE Claude window at a time (two sessions overwrote each other's work on Dec 6).

## Nothing else to run daily
Windows Task Scheduler already does the mail by itself: "SelassieFest Partner Mail Sort" every hour (Outlook Inbox to Partnered, new .eml to BOB)
and "SelassieFest Partnered Mail Export" at 10 AM and 10 PM. A sleeping PC just catches up when it wakes (and the launcher forces a catch-up).

## Read the preflight lines
- `[ok]` fine. `[!]` read it, usually fine to continue. `[X]` stop and fix before working:
  - **Mail task failed / sign-in expired:** double-click `C:\Users\mkepr\Documents\GitHub\selassiefest\Export-Partnered-Mail.bat`, sign in as stephen@selassiefest.com, start again.
  - **BOB audit "MISSING" or "does not balance", or VAULT "NOT in BOB":** an email went missing. Do NOT work. The vault copy is in `C:\Users\mkepr\Documents\BOB-vault`; tell Claude to read `Claude outputs\preflight\bob-coverage.md`.
  - **Supabase test failed:** run `supabase login` / `supabase link` in the repo folder.
- Restart prompt "N h old": its work is finished; put ARCHIVED- at the front of its file name or start with `-NoPrompt`.

## Rules that never change
- No email is moved, renamed, archived or deleted from `C:\Users\mkepr\Downloads\BOB` unless it is proven logged by TWO methods AND you approve in writing. Windows blocks it, the guard hook blocks Claude, the vault keeps a copy.
- Only you lift the protection: `powershell -File C:\Users\mkepr\Documents\GitHub\selassiefest\scripts\bob-protect.ps1 -Unlock` (re-protects at the next launch). Only you edit the locked hook: delete `C:\Users\mkepr\Documents\GitHub\selassiefest\.claude\hooks\.locked`.
- FOIA replies go from the address in the FOIA .eml; sends only after you say "send".

## Minimum file set (everything else in the repo root is retired or occasional)
| File | Role |
|---|---|
| `cl_Start_deepreview.bat` + `cl_Start_deepreview.md` | morning total report (the first double-click) |
| `cl_start_claudeChrome.bat` + `cl_start_claudeChrome.ps1` | the one real launcher and preflight (git-excluded on purpose: it holds your sign-in email) |
| `scripts\bob-reconcile.py`, `bob-vault.py`, `bob-protect.ps1` | audit, vault copy, Windows protection (run by the launcher) |
| `.claude\settings.json` + `.claude\hooks\guard-bob.py` | guard hook (locked) |
| `Sort-Partner-Mail.*`, `Export-Partnered-Mail.*` | mail pipeline, run by Task Scheduler; the .bat only to repair or re-install |

Retired (kept, not deleted) in `C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\retired-launchers\`: `Backfill-14-Days.bat` (one-time calendar backfill; the calendar assistant was never set up), `cl_Start_deepreview.ps1` (folded into the .bat), the Dec 6 launcher backup that contains the old auto-archive code (do not restore).
Still in the repo root and redundant, your call to remove: `start-claude-chrome.*`, `Open-Claude-Here.*`, `Auto-Sync.ps1` (older launchers), `Outlook-Calendar-Assistant.*` (optional Outlook appointments; never set up).
