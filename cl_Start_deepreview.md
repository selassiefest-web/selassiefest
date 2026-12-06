# cl_Start_deepreview: TOTAL AGENT REPORT (read-only)

## COMPLETION CONTRACT (binding; Stephen, Dec 6, 2026; no exceptions, no shortcuts)
Claude has NO CHOICE here. Every method and source below is REQUIRED, and each one must be run to the end before any report is written. A partial run is a failed run.
1. **No sampling.** Never check "the newest 40", "a sample", "the recent ones" or "the first batch". Process EVERY file, EVERY row, EVERY folder, and every message in them. Counts must match: if BOB holds N .eml files, the report states N were read.
2. **No stopping to ask.** Never stop partway to ask "do you want me to continue?" or offer the rest as a follow-up. The rest is part of this task. Run it now. Only a true human gate (password, CAPTCHA, a send needing "send") may pause the work, and the report then names exactly that gate.
3. **One method is never enough.** Confirm each item with at least TWO independent methods and treat disagreement as a finding. For every .eml: (a) its Message-ID searched in fs_partner_activity.summary and grant notes, AND (b) a second match by sender address/domain + date + substance against that partner's activity (many old entries have NO Message-ID, so "no Message-ID found" NEVER proves "not logged"), AND (c) the partner row's own next_step, ball_with and last_contact_at. Only an item that fails ALL of these is "unlogged".
4. **Read every email in full.** From, To, Cc, Date, Subject, Message-ID, decoded body, attachments. Never judge an email from its subject line or filename.
5. **Never report a gap you have not proven.** Before writing "not logged", "no tracker match" or "missing", read the matching partner/grant row and its activity and show the evidence. A wrong "gap" is worse than a slow report.
6. **Self-check before reporting.** Write a coverage table at the top of the report: for each of the 6 SOURCES, items found, items read, items reconciled, and any source that failed with what was tried next. Every row must show found = read = reconciled, or an explicit reason. If any row does not balance, go back and finish it before reporting.
7. **NEVER archive, move, rename or delete an .eml (absolute; Stephen, Dec 6, 2026: "an email archived without being logged must NEVER happen").** An email leaves C:\Users\mkepr\Downloads\BOB only after BOTH (a) a real log entry or grant note for THAT email is proven by two methods (Message-ID AND sender + date + substance in the same entry), shown in the report with the row and activity id, AND (b) Stephen says to file it. The launcher no longer moves anything. If any tool, script or earlier session archived mail, treat that as unproven: re-verify C:\Users\mkepr\Downloads\BOB\archive\ against the partner rows and restore anything that fails. The Dec 6, 2026 restore list is C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\preflight\restored-from-archive-2026-12-06.csv.
8. **Done means all of it.** The words "done", "complete" or "all logged" may be used only when the coverage table balances. Otherwise say exactly what is unfinished and keep working.

## 0 START-UP CHECKLIST
1. Confirm the mcp__claude-in-chrome__* tools are loaded (ToolSearch "chrome"). If not, say so and stop; Stephen restarts with the launcher.
2. Run supabase db query --linked "select 1" to confirm Supabase works. Run git fetch.
3. Then do the report below. READ-ONLY: do not send, write to Supabase, commit, or change any file except the report itself.

## GOAL
Give me one verified picture of everything open, done, and overdue across Ras Tafari Inc. / SelassieFest, as of today. Check every source below before you say anything. Never write "I haven't looked", "Outlook is unavailable" or "please check". If a source fails, say what you tried and try the next route.

## SOURCES (all of them, in this order)
1. Live Supabase (supabase db query --linked): fs_partners, fs_partner_activity, fs_grant_deadlines, fs_partner_letters, rti_calendar_events, gifts/in-kind tables, signing tables.
   - Find rows with a stale or past next_step_due.
   - Find ball_with = 'us' rows.
   - Find rows at reached_out / committed / confirmed with no activity.
   - Find duplicate or companion partner rows.
   - Find grants with passed, open or unfiled deadlines.
2. GitHub: git fetch, git log origin/main, git status. List the supabase/tracker-update-*.sql scripts that exist but may not be applied.
3. C:\Users\mkepr\Downloads\BOB: EVERY .eml in it and in all its subfolders (archive included). START from the launcher's read-only audit, which already ran two automatic methods on every file and regenerates at every launch: C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\preflight\bob-coverage.md (the balanced coverage table) and C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\preflight\bob-ledger.csv (one row per file: status VERIFIED_2 / ID_ONLY / CONTENT_ONLY / UNLOGGED, the matching row ids, and AMOUNT_NOT_IN_TRACKER flags). The statuses are TRIAGE ONLY, never proof: none of them means "done", and UNLOGGED often just means the tracker paraphrases our own outbound sends. Work order: UNLOGGED and AMOUNT_NOT_IN_TRACKER rows first, then ID_ONLY, CONTENT_ONLY, VERIFIED_2. Every file also has a SHA-256-verified copy in C:\Users\mkepr\Documents\BOB-vault, and Windows write-protects the originals, so you cannot and must not move or delete any .eml: read them in place, or copy out if you need a working copy. List EVERY file (state the count) and read EVERY one in full. Reconcile each by ALL of: Message-ID search in fs_partner_activity.summary and grant notes; sender address/domain + date + substance against the matching partner's activity; the partner row's next_step, ball_with and last_contact_at. Do not use eml-processed.md as the check. Skip nothing, including outbound copies, auto-replies and "system" mail: classify each (inbound partner, our own send, calendar digest, newsletter, auto-reply) and say so in the table. For every .eml that fails all checks, give the sender, date, substance, and the rows that need to change.
4. Outlook on the web (https://outlook.office.com/mail/, signed in as stephen@selassiefest.com), every mailbox and folder:
   - Inbox, Partnered, Sent Items, Drafts, Junk, Archive, Deleted Items, and any custom folders.
   - Find replies not in BOB or Supabase, unanswered sent mail, and half-finished drafts.
5. Gmail via Chrome, especially rastafari501c3@gmail.com (the FOIA address), including Inbox, Sent, Spam and All Mail. Also any other Google account signed in.
6. Local notes, for background only. Supabase wins on any conflict, and I want each conflict flagged: C:\Users\mkepr\Documents\GitHub\selassiefest\legal\documents-inbox\CURRENT-STATUS.md, C:\Users\mkepr\Documents\GitHub\selassiefest\legal\documents-inbox\eml-processed.md, C:\Users\mkepr\Documents\GitHub\selassiefest\.claude-notes\next-session.md, C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\todays-outreach\48-hour-blitz-list.md, C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\blitz-drafts\.

## ROUTE BY OWNER (CLAUDE.md "Who does what"), in parallel where independent
- partner-records-steward: partners, activity, every unlogged .eml.
- grants-awards-steward: grant rows, awards, declines, past-due.
- foia-steward: every FOIA request, deadline, extension and reply (replies come from the address in the FOIA .eml, never stephen@).
- calendar-keeper: meetings and calls with no calendar event, time, link or acceptance.
- partner-grant-data-quality-reviewer: review every proposed change set before you show it to me.
Each owner verifies its items against live Supabase before they reach me.

## STANDING RULES TO HONOR
- CPD hold: no partner sends until CPD's GO. The Dec 3, 2026 approval and the GO-update emails are in progress; report which partners got one and which are left.
- Do not mention Obama or Rainbow Beach PAC. Use the old South Holland address on IRS-matched registries.
- SelassieFest 2027 is Sat July 24, 2027 (set). EIN 42-3036705.
- The Humphries hyperfocus window ended Fri Nov 27. Report where that list stands, then drop the hyperfocus restriction.
- Do not ask me to pick between contacts or tell me to check anything. Decide and state it.

## REPORT FORMAT
Use full absolute paths or full URLs for every file or link.
1. Needs a reply or action from me today (who, what, the Message-ID, draft ready yes/no).
2. Unlogged .eml files and mail: proposed tracker changes per row.
3. Overdue or due within 14 days: grants, filings, FOIA, meetings.
4. GO-update status by partner.
5. Conflicts between local notes and Supabase.
6. Draft change sets, reviewed, ready for me to approve. Do not apply them.
7. Closing line: the next item on the list and what it needs.

When you are done, close any Chrome tabs you opened. Do not leave drafts or forms open unless they are waiting on me.
