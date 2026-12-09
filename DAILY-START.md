# Daily start (v3, rewritten Dec 9, 2026)

Full path: C:\Users\mkepr\Documents\GitHub\selassiefest\DAILY-START.md

Two scripts are all you run. Both are double-clicks; nothing is typed.

## 1. `C:\Users\mkepr\Documents\GitHub\selassiefest\CL_Go.bat` : the whole day
Menu: **A** auto (default after 10 seconds) or **C** continue. Runs `C:\Users\mkepr\Documents\GitHub\selassiefest\CL_Go.ps1`.
- **Auto:** one-session lock; required files; checks (Claude account, git, Supabase, Chrome, mail store ignored by git); emergency gate; the mail engine (`CL_Mail.ps1`); Outlook ledger; then Claude runs `C:\Users\mkepr\Documents\GitHub\selassiefest\CL_Autopilot.md` unattended in a read-only Chrome (it can navigate and read, never click, type or send). Gmail (selassiefest, jamaicanstevie87, rastafari501c3) is read in that Chrome with `get_page_text`, confirming the address in the page title first. When Claude exits, code creates the Outlook reply drafts (never sent), then **verifies and commits** (`C:\Users\mkepr\Documents\GitHub\selassiefest\scripts\run-verify.ps1`; the verdict DONE, DONE EXCEPT or INCOMPLETE is decided by code, not by Claude), then **emails you the report** (code, not Claude, through the `rti-outreach` "notify" action, fixed to stephen@selassiefest.com, once per run).
- **Continue:** fast, touches no mail. Claude reads `C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\TODAY.md` and the open handoffs, summarizes and asks how to proceed (`C:\Users\mkepr\Documents\GitHub\selassiefest\CL_Continue.md`).
- INCOMPLETE: double-click `CL_Go.bat` again; it resumes, and each gap is listed with its fix in `C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\preflight\verify-report.md`.

## 2. `C:\Users\mkepr\Documents\GitHub\selassiefest\CL_Mail.bat` : all mailbox work
Menu: **G** go (default after 15 seconds), **P** preview (changes nothing), **I** install the hourly schedule. Stages: Sort, Export, Integrity, File (gated by the Supabase Message-ID check and the no-skimming facts gate), MarkRead, Ledger, Drafts. The hourly task never files mail.

## What only you do
- Say "send" for each draft (drafts wait in Outlook Drafts and in `C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\drafts-<date>\`); you press Send.
- Sign an org mailbox back in with "Add another account" in Chrome Profile 38 "Craig" if one ever drops out; the run reports it as the single blocker.
- Never type a command. If something needs one, that is a defect: tell Claude.

## Files that matter
| File | Role |
|---|---|
| `CL_Go.bat`, `CL_Go.ps1` | the day: checks, mail, Claude, verify, commit, report email |
| `CL_Mail.bat`, `CL_Mail.ps1` | all mailbox work |
| `CL_Autopilot.md`, `CL_Continue.md` | the unattended job; the fast start |
| `scripts\run-verify.ps1` | verify and commit, code-judged |
| `scripts\outlook-ledger.ps1`, `scripts\email-facts-*`, `scripts\autopilot-verify.py` | Outlook by code; no-skimming gate; Message-ID gate |
| `scripts\bob-reconcile.py`, `bob-vault.py`, `bob-protect.ps1`, `.claude\hooks\guard-bob.py` | mail audit, vault copy `C:\Users\mkepr\Documents\BOB-vault`, Windows protection, guard hook (locked) |

Working files are in `C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\preflight\` (`launcher-lines.txt`, `run-state.json`, `verify-result.json`, `verify-report.md`, `outlook-ledger.json`, `outlook-decisions.json`, `held-mail.txt`).

## Reading the launcher lines
`[RAN]` fine. `[RAN !]` read it, usually fine. `[FAILED]` needs fixing but does not stop Claude, except the emergencies that do: wrong Claude account, a saved email MISSING, or the mail store not ignored by git.
- Supabase failed: `supabase login` and `supabase link` in the repo folder; the error is in `C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\preflight\supabase-last-error.txt`.

## Rules that never change
- No email is moved, renamed, archived or deleted from the mail store unless proven logged AND approved. Windows blocks it, the guard hook blocks Claude, the vault keeps a copy. Your double-click of the script is the approval to file reviewed, fully verified mail (Dec 8, 2026).
- Gmail: read only selassiefest@gmail.com, rastafari501c3@gmail.com and jamaicanstevie87@gmail.com; never clrainfordlpm1@gmail.com or 2ndchinc@gmail.com.
- Replies are drafts only; sends happen after you say "send". FOIA replies go from the address in the FOIA email.

## Superseded (still on disk until you say "delete" after two clean runs)
`Start_CL.*`, `Start_CL_2.*`, `3_Approve_Reviewed_Mail_CL.*`, `3_File_Approved_Mail_CL.*`, `3_File_Mail_CL.bat`, `4_Retire_Old_Folder_CL.*`, `Sort-Partner-Mail.*`, `Export-Partnered-Mail.*`. Full list: `C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\handoff-2026-12-08-gmail-and-two-script-system.md`.
