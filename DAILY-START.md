# Daily start (Stephen's routine; written Dec 6, 2026)

Full path: C:\Users\mkepr\Documents\GitHub\selassiefest\DAILY-START.md

## The whole routine is one double-click
1. **Morning, FIRST and only:** double-click `C:\Users\mkepr\Documents\GitHub\selassiefest\1_Start_Morning_CL.bat`.
   Wait for the preflight to finish; it fixes what it can by itself, in this order:
   one-session check, account, Chrome, git, Supabase, **mail catch-up** (if the hourly sorter or the 10 AM / 10 PM export is stale
   because the PC was asleep, it runs the Windows task now and waits), stray .eml in Downloads, **mail audit** (every .eml in BOB by two methods,
   SHA-256 inventory, MISSING alarm), **vault copy**, **Windows write-protection** of all saved mail.
   Then Claude starts with `cl_Start_deepreview.md` loaded and gives the total report (read-only). Approve its change sets; it applies them.
2. **Later, for each separate work session:** double-click `C:\Users\mkepr\Documents\GitHub\selassiefest\2_Start_Work_CL.bat`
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
| `1_Start_Morning_CL.bat` + `1_Start_Morning_CL.ps1` + `cl_Start_deepreview.md` | RUN 1: preflight + morning total report. The .ps1 is the one real launcher (git-excluded: holds your sign-in email) |
| `2_Start_Work_CL.bat` + `2_Start_Work_CL.ps1` | RUN 2: later work sessions; calls the 1_ launcher with -Work (newest restart prompt) |
| `scripts\bob-reconcile.py`, `bob-vault.py`, `bob-protect.ps1` | audit, vault copy, Windows protection (run by the launcher) |
| `.claude\settings.json` + `.claude\hooks\guard-bob.py` | guard hook (locked) |
| `Sort-Partner-Mail.*`, `Export-Partnered-Mail.*` | mail pipeline, run by Task Scheduler; the .bat only to repair or re-install |

Retired (kept, not deleted) in `C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\retired-launchers\`: `Backfill-14-Days.bat` (one-time calendar backfill; the calendar assistant was never set up), the old `cl_Start_deepreview.*` and `cl_start_claudeChrome.*` (replaced by the 1_ and 2_ files), the Dec 6 launcher backup that contains the old auto-archive code (do not restore).
Left alone on purpose (they start a different Claude account): `start-claude-chrome.*`, `Open-Claude-Here.*`, `Auto-Sync.ps1`. `Outlook-Calendar-Assistant.*` is optional and never set up.

## The mail store (since Dec 6, 2026): fresh mail, processed mail, never in git
- **Where:** `C:\Users\mkepr\Documents\GitHub\selassiefest\mail-store\incoming` (fresh mail waiting) and `C:\Users\mkepr\Documents\GitHub\selassiefest\mail-store\archive` (mail you approved as processed). Git ignores the folder (`.gitignore` and `.git/info/exclude`); the launcher proves it with `git check-ignore` at every start and shows `[X]` if that ever fails.
- **Flow:** the hourly sorter and the 10 AM / 10 PM export save new mail to `incoming`. Claude reads and logs it (two methods). After you approve, `C:\Users\mkepr\Documents\GitHub\selassiefest\3_File_Approved_Mail_CL.bat` (you run it, not Claude) files the approved names from `incoming` to `archive\<date>`. File names keep their 16-character key, and the sorter and exporter skip any key already in incoming or archive, so processed mail never comes back from Outlook.
- **Approval:** the file `C:\Users\mkepr\Documents\GitHub\selassiefest\.claude\bob-move-approval.txt`, which only you create: line 1 an expiry `YYYY-MM-DD HH:MM`, then exact `.eml` names (or `ALL`). `3_File_Approved_Mail_CL.bat` is a dry run; add `-Go` to file for real. It lifts the Windows protection on the store, files, and re-applies it.
- **Old folder:** `C:\Users\mkepr\Downloads\BOB` was RETIRED Dec 6, 2026: its 676 .eml were deleted by `4_Retire_Old_Folder_CL.bat -Go` only after SHA-256 proof of identical copies in the store and the vault. Nothing is written to it any more. The audit, vault and protection now cover the store and the vault.

## One-time: retire the old BOB folder
`C:\Users\mkepr\Documents\GitHub\selassiefest\4_Retire_Old_Folder_CL.bat` (Stephen only). Dry run first: it runs `scripts\mail-retire-proof.py`, which proves every old `.eml` has an identical copy (SHA-256) in the store AND in the vault. Then create the approval file (line 1 expiry, line 2 `RETIRE-OLD-FOLDER`) and run it with `-Go`: it deletes only the old folder's `.eml` files and never touches other files. After that Claude drops the old folder from the audit, vault and sorter lists.

## What the restart prompt is
A note file `Claude outputs\restart-prompt-*.md` that a previous session wrote to brief the next one. `2_Start_Work_CL.bat` loads the newest one as Claude's first instruction; the morning launcher ignores it. When its job is done, put `ARCHIVED-` at the front of its file name so it stops loading.


