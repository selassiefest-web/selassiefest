# outlook-ledger.ps1  (Dec 8, 2026)  DETERMINISTIC Outlook coverage for stephen@selassiefest.com via Microsoft Graph. No model, no Chrome.
#
#   -Ledger    list EVERY message (all folders, hidden and child folders included) that is unread OR newer than the watermark, and match each to
#              live Supabase by its Message-ID. Writes Claude outputs\preflight\outlook-ledger.json  (this is the DENOMINATOR: nothing can be skipped).
#   -Status    compare the ledger with the decisions file; prints COMPLETE or the exact list of UNDECIDED messages. Read-only.
#   -Read <Message-ID>  [-SaveTo <folder>]  print one message in full (headers, text body, attachment list); saves attachments to the folder. Read-only, does NOT mark read.
#   -CreateDrafts <file.json>  put reply/new-mail DRAFTS into the Outlook Drafts folder (never sends). File: [ {"to":["a@b.com"],"cc":["stephen@selassiefest.com"],"subject":"...","html":"<p>Greetings X,</p>...","replyTo":"<Message-ID of the mail being answered, optional: threads the reply>"} ]
#              Duplicates (same recipients + subject) are skipped. Created drafts are remembered in outlook-created-drafts.json and left out of the ledger.
#   -MarkRead  mark READ only messages that are proven logged (Message-ID found in Supabase) or decided logged/noise with a valid reason or evidence id.
#              Held and undecided messages stay UNREAD. Never moves, deletes, flags, replies. Advances the watermark only when COMPLETE.
#
# Decisions file (written by Claude, validated here): Claude outputs\preflight\outlook-decisions.json
#   [ { "mid": "<Message-ID without <>>", "decision": "logged" | "noise" | "held", "reason": "text", "evidence_id": "uuid of the activity/partner/grant row (required for logged)" } ]
# Signs in ONLY as stephen@selassiefest.com (aborts before reading anything if Graph connects as another account).
param([switch]$Ledger, [switch]$Status, [switch]$MarkRead, [switch]$NoDecisions, [string]$Read = '', [string]$SaveTo = '', [string]$CreateDrafts = '', [int]$DefaultDays = 14)
$ErrorActionPreference = 'Stop'
$Mailbox = 'stephen@selassiefest.com'
$Repo = Split-Path -Parent $PSScriptRoot
$Pre = Join-Path $Repo 'Claude outputs\preflight'
$LedgerFile = Join-Path $Pre 'outlook-ledger.json'
$DecFile = Join-Path $Pre 'outlook-decisions.json'
$WmFile = Join-Path $Pre 'outlook-watermark.txt'
$MadeFile = Join-Path $Pre 'outlook-created-drafts.json'
$env:AI_AGENT = 'claude-code'   # Supabase CLI prints JSON
New-Item -ItemType Directory -Force -Path $Pre | Out-Null

function Read-JsonList([string]$Path) {
    if (-not (Test-Path -LiteralPath $Path)) { return @() }
    $raw = Get-Content -Raw -LiteralPath $Path -Encoding UTF8
    if (-not $raw -or -not $raw.Trim()) { return @() }
    @($raw | ConvertFrom-Json | ForEach-Object { $_ })   # ForEach-Object unrolls the list into its items
}
function Invoke-Sb([string]$Sql) {
    foreach ($try in 1..3) {
        Push-Location $Repo
        $prevEap = $ErrorActionPreference; $ErrorActionPreference = 'Continue'   # the CLI writes progress text to stderr; that is not an error
        try { $o = ((supabase db query --linked --agent yes $Sql 2>&1) | ForEach-Object { "$_" }) -join "`n" } finally { $ErrorActionPreference = $prevEap; Pop-Location }
        $m = [regex]::Match($o, '\{.*\}', 'Singleline')
        if ($m.Success) { try { $d = $m.Value | ConvertFrom-Json; if ($d.PSObject.Properties.Name -contains 'rows' -and $d._tag -ne 'Error') { return @($d.rows) } } catch {} }
        Start-Sleep -Seconds 5
    }
    throw "Supabase query failed 3 times: " + (($o -replace '\s+', ' ').Substring(0, [Math]::Min(200, $o.Length)))
}
function Connect-Outlook {
    Import-Module Microsoft.Graph.Authentication
    Connect-MgGraph -Scopes 'User.Read', 'Mail.ReadWrite' -ContextScope CurrentUser -NoWelcome -LoginHint $Mailbox | Out-Null
    $me = Invoke-MgGraphRequest -Method GET -Uri 'https://graph.microsoft.com/v1.0/me?$select=mail,userPrincipalName' -OutputType Hashtable
    if ($me.mail -ine $Mailbox -and $me.userPrincipalName -ine $Mailbox) { throw "Graph connected as $($me.userPrincipalName), not $Mailbox. Nothing was read." }
}
function Get-Pages([string]$Uri) {
    $all = @()
    while ($Uri) {
        $r = Invoke-MgGraphRequest -Method GET -Uri $Uri -OutputType Hashtable
        $all += @($r.value); $Uri = $r['@odata.nextLink']
    }
    $all
}
function Get-AllFolders {
    $out = @(); $queue = @()
    $queue += Get-Pages 'https://graph.microsoft.com/v1.0/me/mailFolders?$select=id,displayName,childFolderCount&$top=100&includeHiddenFolders=true'
    while ($queue.Count -gt 0) {
        $f = $queue[0]; $queue = @($queue | Select-Object -Skip 1)
        $out += [pscustomobject]@{ Id = $f.id; Name = $f.displayName }
        if ($f.childFolderCount -gt 0) { $queue += Get-Pages ("https://graph.microsoft.com/v1.0/me/mailFolders/" + [uri]::EscapeDataString($f.id) + '/childFolders?$select=id,displayName,childFolderCount&$top=100') }
    }
    $out
}
function Get-Key($m) { $k = [string]$m.internetMessageId; $k = $k.Trim().Trim('<', '>').Trim(); if (-not $k) { $k = 'graph:' + $m.id }; $k }

if ($Ledger) {
    Connect-Outlook
    $since = (Get-Date).ToUniversalTime().AddDays(-$DefaultDays)
    if (Test-Path $WmFile) { try { $since = [datetime]::Parse((Get-Content -LiteralPath $WmFile -TotalCount 1), $null, 'RoundtripKind').ToUniversalTime() } catch {} }
    $sinceIso = $since.ToString("yyyy-MM-ddTHH:mm:ssZ")
    $genAt = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
    $folders = Get-AllFolders
    $madeIds = @{}
    foreach ($d in (Read-JsonList $MadeFile)) { if ($d.id) { $madeIds[[string]$d.id] = $true } }
    $sel = 'id,internetMessageId,subject,from,receivedDateTime,isRead,hasAttachments'
    $msgs = @{}
    $perFolder = @()
    foreach ($f in $folders) {
        $base = "https://graph.microsoft.com/v1.0/me/mailFolders/" + [uri]::EscapeDataString($f.Id) + "/messages?`$select=$sel&`$top=100&"
        $u = Get-Pages ($base + "`$filter=" + [uri]::EscapeDataString("isRead eq false"))
        $n = Get-Pages ($base + "`$filter=" + [uri]::EscapeDataString("receivedDateTime ge $sinceIso"))
        $cnt = 0
        foreach ($m in @($u) + @($n)) { if ((-not $msgs.ContainsKey($m.id)) -and (-not $madeIds.ContainsKey([string]$m.id))) { $msgs[$m.id] = [pscustomobject]@{ folder = $f.Name; gid = $m.id; mid = (Get-Key $m); subject = [string]$m.subject; from = [string]$m.from.emailAddress.address; received = [string]$m.receivedDateTime; isRead = [bool]$m.isRead; attach = [bool]$m.hasAttachments }; $cnt++ } }
        $perFolder += [pscustomobject]@{ folder = $f.Name; found = $cnt }
    }
    $list = @($msgs.Values)
    # match to Supabase by Message-ID, 40 at a time
    $evid = @{}
    for ($i = 0; $i -lt $list.Count; $i += 40) {
        $chunk = $list[$i..([Math]::Min($i + 39, $list.Count - 1))] | Where-Object { $_.mid -notlike 'graph:*' -and $_.mid -match '^[A-Za-z0-9._@+=$%\-]+$' }
        if (-not $chunk) { continue }
        $vals = (($chunk | ForEach-Object { "('" + $_.mid.Replace("'", "''") + "')" }) -join ',')
        # PROOF RULE (Dec 9, 2026): a Message-ID found in a note, a stage row or a reply's in_reply_to / references line is NOT proof that the mail itself was logged.
        # Activity proves only when it is a row of kind 'email'; grant and partner notes still count; any hit that merely quotes the ID after 'in reply to' or 'references' is ignored.
        $exT = @'
lower({COL}) !~ ('(in[ _-]?reply[ _-]?to|references)[^a-z0-9<]{0,8}<?' || regexp_replace(lower(v.mid), '([.^$*+?()\[\]{}|\\])', '\\\1', 'g'))
'@
        $exA = $exT.Replace('{COL}', 'a.summary'); $exG = $exT.Replace('{COL}', "coalesce(g.notes,'')"); $exP = $exT.Replace('{COL}', "coalesce(p.notes,'')")
        $sql = "select v.mid, (select a.id::text from fs_partner_activity a where a.kind='email' and strpos(lower(a.summary), lower(v.mid))>0 and $exA limit 1) as aid, (select g.id::text from fs_grant_deadlines g where strpos(lower(coalesce(g.notes,'')), lower(v.mid))>0 and $exG limit 1) as gid, (select p.id::text from fs_partners p where strpos(lower(coalesce(p.notes,'')), lower(v.mid))>0 and $exP limit 1) as pid from (values $vals) v(mid)"
        foreach ($r in (Invoke-Sb $sql)) { $e = @($r.aid, $r.gid, $r.pid | Where-Object { $_ })[0]; if ($e) { $evid[[string]$r.mid] = [string]$e } }
    }
    foreach ($m in $list) { $m | Add-Member -NotePropertyName proven -NotePropertyValue ($evid.ContainsKey($m.mid)) -Force; $m | Add-Member -NotePropertyName evidence -NotePropertyValue $(if ($evid.ContainsKey($m.mid)) { $evid[$m.mid] } else { '' }) -Force }
    $doc = [pscustomobject]@{ generatedAt = $genAt; sinceUtc = $sinceIso; mailbox = $Mailbox; folders = $perFolder; total = $list.Count; messages = $list }
    ($doc | ConvertTo-Json -Depth 6) | Set-Content -LiteralPath $LedgerFile -Encoding UTF8
    $prov = @($list | Where-Object { $_.proven }).Count
    Write-Output ("LEDGER: {0} messages in scope (unread, or received since {1}) across {2} folders; {3} proven logged in Supabase by Message-ID; {4} need a decision. File: {5}" -f $list.Count, $sinceIso, $folders.Count, $prov, ($list.Count - $prov), $LedgerFile)
    foreach ($pf in $perFolder) { Write-Output ("   {0}: {1}" -f $pf.folder, $pf.found) }
    exit 0
}

if ($CreateDrafts) {
    if (-not (Test-Path -LiteralPath $CreateDrafts)) { Write-Output "NO FILE: $CreateDrafts"; exit 3 }
    $items = Read-JsonList $CreateDrafts
    if ($items.Count -eq 0) { Write-Output 'DRAFTS: the file holds no drafts'; exit 3 }
    Connect-Outlook
    $made = @(Read-JsonList $MadeFile)
    $created = 0; $skipped = 0; $failed = 0
    foreach ($it in $items) {
        $to = @($it.to | Where-Object { $_ }); $cc = @($it.cc | Where-Object { $_ })
        $oldKey = (($to -join ',').ToLower() + '|' + [string]$it.subject)      # the record key used before replies were told apart: still matched, so nothing already drafted is drafted again
        $key = $oldKey + '|' + ([string]$it.replyTo).Trim().Trim('<', '>').ToLower()      # a second reply in the same thread answers a different message, so it is a different draft
        $bodyHash = ([BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes([string]$it.html))) -replace '-', '')
        $prev = @($made | Where-Object { $_.key -eq $key -or ($_.key -eq $oldKey -and (-not $it.replyTo -or $_.bodyHash)) })      # a record from before body hashes existed cannot tell two replies in one thread apart: it never blocks a reply that names its own replyTo
        if ($prev.Count -gt 0) {
            $last = $prev[-1]      # the newest record for this draft
            # the same content, or a record written before body hashes existed: never drafted again (even after you sent or deleted it, so a file that is processed twice cannot re-create a mail you already sent)
            if (-not $last.bodyHash -or [string]$last.bodyHash -eq $bodyHash) { $skipped++; Write-Output ("SKIPPED (already drafted): " + $it.subject); continue }
            # the body CHANGED. If the earlier draft is still in Drafts, a second near-identical draft could be sent by mistake: stop and say so. If it was sent or deleted, this is a new message in the thread.
            $stillDraft = $false
            try {
                $g = Invoke-MgGraphRequest -Method GET -Uri ("https://graph.microsoft.com/v1.0/me/messages/" + [uri]::EscapeDataString([string]$last.id) + '?$select=id,isDraft,parentFolderId') -OutputType Hashtable
                $df = Invoke-MgGraphRequest -Method GET -Uri 'https://graph.microsoft.com/v1.0/me/mailFolders/drafts?$select=id' -OutputType Hashtable
                $stillDraft = ([bool]$g.isDraft -and [string]$g.parentFolderId -eq [string]$df.id)
            } catch {
                if ($_.Exception.Message -match 'NotFound|ErrorItemNotFound|404') { $stillDraft = $false }      # the id no longer exists: it was sent (it moved to Sent Items) or removed
                else { $stillDraft = $true; Write-Output ("COULD NOT CHECK whether the earlier draft is still in Drafts (" + $_.Exception.Message + "); treated as still there, to be safe") }
            }
            if ($stillDraft) { $failed++; Write-Output ("CHANGED, NOT CREATED (an older version of this draft is still in Outlook Drafts: delete or send it there, then run again): " + $it.subject); continue }
        }
        try {
            $toR = @($to | ForEach-Object { @{ emailAddress = @{ address = $_ } } }); $ccR = @($cc | ForEach-Object { @{ emailAddress = @{ address = $_ } } })
            $draft = $null
            if ($it.replyTo) {
                $rid = ([string]$it.replyTo).Trim()
                if ($rid -notmatch '^<') { $rid = '<' + $rid.Trim('<', '>') + '>' }
                $flt = [uri]::EscapeDataString("internetMessageId eq '" + $rid.Replace("'", "''") + "'")
                $hit = @((Invoke-MgGraphRequest -Method GET -Uri ("https://graph.microsoft.com/v1.0/me/messages?`$filter=$flt&`$select=id&`$top=1") -OutputType Hashtable).value)
                if ($hit.Count -gt 0) {
                    $draft = Invoke-MgGraphRequest -Method POST -Uri ("https://graph.microsoft.com/v1.0/me/messages/" + [uri]::EscapeDataString($hit[0].id) + "/createReply") -Body '{}' -ContentType 'application/json' -OutputType Hashtable
                    $quoted = ''
                    $cur = Invoke-MgGraphRequest -Method GET -Uri ("https://graph.microsoft.com/v1.0/me/messages/" + [uri]::EscapeDataString($draft.id) + '?$select=body') -OutputType Hashtable
                    if ($cur.body.content) { $quoted = [string]$cur.body.content }
                    $patch = @{ subject = [string]$it.subject; body = @{ contentType = 'HTML'; content = ([string]$it.html + '<br>' + $quoted) } }
                    if ($toR.Count) { $patch.toRecipients = $toR }; if ($ccR.Count) { $patch.ccRecipients = $ccR }
                    Invoke-MgGraphRequest -Method PATCH -Uri ("https://graph.microsoft.com/v1.0/me/messages/" + [uri]::EscapeDataString($draft.id)) -Body ($patch | ConvertTo-Json -Depth 6) -ContentType 'application/json' | Out-Null
                } else {
                    throw ("the mail this reply answers (Message-ID " + $rid + ") is not in the mailbox, so a threaded reply cannot be made. NOT drafted: an unthreaded copy would break the thread.")
                }
            }
            if (-not $draft) {
                $body = @{ subject = [string]$it.subject; body = @{ contentType = 'HTML'; content = [string]$it.html }; toRecipients = $toR; ccRecipients = $ccR }
                $draft = Invoke-MgGraphRequest -Method POST -Uri 'https://graph.microsoft.com/v1.0/me/messages' -Body ($body | ConvertTo-Json -Depth 6) -ContentType 'application/json' -OutputType Hashtable
            }
            $made += [pscustomobject]@{ id = [string]$draft.id; key = $key; subject = [string]$it.subject; bodyHash = $bodyHash; created = (Get-Date).ToUniversalTime().ToString('o') }
            ('[' + (($made | ForEach-Object { $_ | ConvertTo-Json -Depth 4 -Compress }) -join ',') + ']') | Set-Content -LiteralPath $MadeFile -Encoding UTF8
            $created++; Write-Output ("DRAFTED in Outlook Drafts: " + $it.subject + $(if ($it.replyTo) { '  (threaded reply)' } else { '' }))
        } catch { $failed++; Write-Output ("FAILED: " + $it.subject + " :: " + $_.Exception.Message) }
    }
    Write-Output ("DRAFTS: {0} created, {1} skipped (already drafted), {2} failed. They are in the Outlook Drafts folder, unsent." -f $created, $skipped, $failed)
    exit $(if ($failed -eq 0) { 0 } else { 5 })
}

if ($Read) {
    if (-not (Test-Path $LedgerFile)) { Write-Output "NO LEDGER (run -Ledger first)"; exit 3 }
    $doc = Get-Content -Raw -LiteralPath $LedgerFile -Encoding UTF8 | ConvertFrom-Json
    $key = $Read.Trim().Trim('<', '>')
    $m = @($doc.messages | Where-Object { $_.mid -ieq $key -or $_.gid -eq $key }) | Select-Object -First 1
    if (-not $m) { Write-Output "Message not in the ledger: $Read"; exit 3 }
    Connect-Outlook
    $g = Invoke-MgGraphRequest -Method GET -Uri ("https://graph.microsoft.com/v1.0/me/messages/" + [uri]::EscapeDataString($m.gid) + '?$select=subject,from,toRecipients,ccRecipients,receivedDateTime,body,hasAttachments,internetMessageId') -OutputType Hashtable
    $to = (@($g.toRecipients) | ForEach-Object { $_.emailAddress.address }) -join '; '
    $cc = (@($g.ccRecipients) | ForEach-Object { $_.emailAddress.address }) -join '; '
    $body = [string]$g.body.content
    if ($g.body.contentType -eq 'html') { $body = [regex]::Replace($body, '(?is)<(script|style).*?</\1>', ''); $body = [regex]::Replace($body, '(?i)<br\s*/?>|</p>|</div>|</tr>', "`n"); $body = [regex]::Replace($body, '<[^>]+>', ''); $body = [System.Net.WebUtility]::HtmlDecode($body); $body = [regex]::Replace($body, "[ `t]+", ' '); $body = [regex]::Replace($body, "(\r?\n\s*){3,}", "`n`n") }
    Write-Output ("FOLDER: " + $m.folder); Write-Output ("FROM: " + $g.from.emailAddress.name + " <" + $g.from.emailAddress.address + ">"); Write-Output ("TO: " + $to); if ($cc) { Write-Output ("CC: " + $cc) }
    Write-Output ("DATE: " + $g.receivedDateTime); Write-Output ("SUBJECT: " + $g.subject); Write-Output ("MESSAGE-ID: " + $g.internetMessageId); Write-Output "BODY:"; Write-Output $body.Trim()
    if ($g.hasAttachments) {
        $att = (Invoke-MgGraphRequest -Method GET -Uri ("https://graph.microsoft.com/v1.0/me/messages/" + [uri]::EscapeDataString($m.gid) + '/attachments?$select=id,name,contentType,size') -OutputType Hashtable).value
        foreach ($a in @($att)) {
            Write-Output ("ATTACHMENT: " + $a.name + " (" + $a.contentType + ", " + $a.size + " bytes)")
            if ($SaveTo) {
                New-Item -ItemType Directory -Force -Path $SaveTo | Out-Null
                $safe = ($a.name -replace '[\/:*?"<>|]', '_')
                try { Invoke-MgGraphRequest -Method GET -Uri ("https://graph.microsoft.com/v1.0/me/messages/" + [uri]::EscapeDataString($m.gid) + "/attachments/" + [uri]::EscapeDataString($a.id) + '/$value') -OutputFilePath (Join-Path $SaveTo $safe) | Out-Null; Write-Output ("   saved: " + (Join-Path $SaveTo $safe)) } catch { Write-Output ("   could not save: " + $_.Exception.Message) }
            }
        }
    }
    exit 0
}

if ($Status -or $MarkRead) {
    if (-not (Test-Path $LedgerFile)) { Write-Output "STATUS: NO LEDGER (run -Ledger first)"; exit 3 }
    $doc = Get-Content -Raw -LiteralPath $LedgerFile -Encoding UTF8 | ConvertFrom-Json
    $dec = @{}
    if (-not $NoDecisions) { foreach ($d in (Read-JsonList $DecFile)) { if ($d.mid) { $dec[[string]$d.mid] = $d } } }      # -NoDecisions: only messages proven logged in Supabase are marked; no decision (stale or missing) is used
    # validate evidence ids of 'logged' decisions against live Supabase
    $needEv = @($dec.Values | Where-Object { $_.decision -eq 'logged' -and $_.evidence_id } | ForEach-Object { [string]$_.evidence_id } | Where-Object { $_ -match '^[0-9a-fA-F-]{36}$' } | Select-Object -Unique)
    $validEv = @{}
    if ($needEv.Count -gt 0) {
        $ids = ($needEv | ForEach-Object { "'" + $_ + "'" }) -join ','
        foreach ($r in (Invoke-Sb "select id::text i from fs_partner_activity where id::text in ($ids) union select id::text from fs_partners where id::text in ($ids) union select id::text from fs_grant_deadlines where id::text in ($ids)")) { $validEv[[string]$r.i] = $true }
    }
    $undecided = @(); $toMark = @(); $held = 0; $bad = @()
    foreach ($m in $doc.messages) {
        $d = $dec[[string]$m.mid]
        if ($m.proven) { $toMark += $m; continue }
        if (-not $d) { $undecided += $m; continue }
        switch ($d.decision) {
            'logged' { if ($d.evidence_id -and $validEv.ContainsKey([string]$d.evidence_id)) { $toMark += $m } else { $bad += $m; $undecided += $m } }
            'noise'  { if (([string]$d.reason).Length -ge 8) { $toMark += $m } else { $bad += $m; $undecided += $m } }
            'held'   { $held++ }
            default  { $bad += $m; $undecided += $m }
        }
    }
    $complete = ($undecided.Count -eq 0)
    Write-Output ("STATUS: {0}. In scope {1}; proven or validly decided {2}; held (stay unread) {3}; UNDECIDED or invalid {4}." -f $(if ($complete) { 'COMPLETE' } else { 'INCOMPLETE' }), $doc.total, $toMark.Count, $held, $undecided.Count)
    foreach ($u in ($undecided | Select-Object -First 60)) { Write-Output ("   UNDECIDED [{0}] {1} | {2} | {3} | mid {4}" -f $u.folder, $u.received, $u.from, ($u.subject.Substring(0, [Math]::Min(60, $u.subject.Length))), $u.mid) }
    if ($undecided.Count -gt 60) { Write-Output ("   ... and " + ($undecided.Count - 60) + " more") }
    if ($MarkRead) {
        Connect-Outlook
        $marked = 0; $already = 0
        foreach ($m in $toMark) {
            if ($m.isRead) { $already++; continue }
            Invoke-MgGraphRequest -Method PATCH -Uri ("https://graph.microsoft.com/v1.0/me/messages/" + [uri]::EscapeDataString($m.gid)) -Body (@{ isRead = $true } | ConvertTo-Json) -ContentType 'application/json' | Out-Null
            $marked++
        }
        Write-Output ("MARKED READ: {0} messages (already read: {1}). Held and undecided stay unread." -f $marked, $already)
        if ($complete) { Set-Content -LiteralPath $WmFile -Value $doc.generatedAt -Encoding UTF8; Write-Output ("Watermark advanced to " + $doc.generatedAt) }
        else { Write-Output "Watermark NOT advanced (incomplete): the next ledger covers the same ground again." }
    }
    exit $(if ($complete) { 0 } else { 4 })
}
Write-Output "Usage: outlook-ledger.ps1 -Ledger | -Status | -MarkRead"
