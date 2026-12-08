# outlook-ledger.ps1  (Dec 8, 2026)  DETERMINISTIC Outlook coverage for stephen@selassiefest.com via Microsoft Graph. No model, no Chrome.
#
#   -Ledger    list EVERY message (all folders, hidden and child folders included) that is unread OR newer than the watermark, and match each to
#              live Supabase by its Message-ID. Writes Claude outputs\preflight\outlook-ledger.json  (this is the DENOMINATOR: nothing can be skipped).
#   -Status    compare the ledger with the decisions file; prints COMPLETE or the exact list of UNDECIDED messages. Read-only.
#   -Read <Message-ID>  [-SaveTo <folder>]  print one message in full (headers, text body, attachment list); saves attachments to the folder. Read-only, does NOT mark read.
#   -MarkRead  mark READ only messages that are proven logged (Message-ID found in Supabase) or decided logged/noise with a valid reason or evidence id.
#              Held and undecided messages stay UNREAD. Never moves, deletes, flags, replies. Advances the watermark only when COMPLETE.
#
# Decisions file (written by Claude, validated here): Claude outputs\preflight\outlook-decisions.json
#   [ { "mid": "<Message-ID without <>>", "decision": "logged" | "noise" | "held", "reason": "text", "evidence_id": "uuid of the activity/partner/grant row (required for logged)" } ]
# Signs in ONLY as stephen@selassiefest.com (aborts before reading anything if Graph connects as another account).
param([switch]$Ledger, [switch]$Status, [switch]$MarkRead, [string]$Read = '', [string]$SaveTo = '', [int]$DefaultDays = 14)
$ErrorActionPreference = 'Stop'
$Mailbox = 'stephen@selassiefest.com'
$Repo = Split-Path -Parent $PSScriptRoot
$Pre = Join-Path $Repo 'Claude outputs\preflight'
$LedgerFile = Join-Path $Pre 'outlook-ledger.json'
$DecFile = Join-Path $Pre 'outlook-decisions.json'
$WmFile = Join-Path $Pre 'outlook-watermark.txt'
$env:AI_AGENT = 'claude-code'   # Supabase CLI prints JSON
New-Item -ItemType Directory -Force -Path $Pre | Out-Null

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
    $sel = 'id,internetMessageId,subject,from,receivedDateTime,isRead,hasAttachments'
    $msgs = @{}
    $perFolder = @()
    foreach ($f in $folders) {
        $base = "https://graph.microsoft.com/v1.0/me/mailFolders/" + [uri]::EscapeDataString($f.Id) + "/messages?`$select=$sel&`$top=100&"
        $u = Get-Pages ($base + "`$filter=" + [uri]::EscapeDataString("isRead eq false"))
        $n = Get-Pages ($base + "`$filter=" + [uri]::EscapeDataString("receivedDateTime ge $sinceIso"))
        $cnt = 0
        foreach ($m in @($u) + @($n)) { if (-not $msgs.ContainsKey($m.id)) { $msgs[$m.id] = [pscustomobject]@{ folder = $f.Name; gid = $m.id; mid = (Get-Key $m); subject = [string]$m.subject; from = [string]$m.from.emailAddress.address; received = [string]$m.receivedDateTime; isRead = [bool]$m.isRead; attach = [bool]$m.hasAttachments }; $cnt++ } }
        $perFolder += [pscustomobject]@{ folder = $f.Name; found = $cnt }
    }
    $list = @($msgs.Values)
    # match to Supabase by Message-ID, 40 at a time
    $evid = @{}
    for ($i = 0; $i -lt $list.Count; $i += 40) {
        $chunk = $list[$i..([Math]::Min($i + 39, $list.Count - 1))] | Where-Object { $_.mid -notlike 'graph:*' -and $_.mid -match '^[A-Za-z0-9._@+=$%\-]+$' }
        if (-not $chunk) { continue }
        $vals = (($chunk | ForEach-Object { "('" + $_.mid.Replace("'", "''") + "')" }) -join ',')
        $sql = "select v.mid, (select a.id::text from fs_partner_activity a where strpos(lower(a.summary), lower(v.mid))>0 limit 1) as aid, (select g.id::text from fs_grant_deadlines g where strpos(lower(coalesce(g.notes,'')), lower(v.mid))>0 limit 1) as gid, (select p.id::text from fs_partners p where strpos(lower(coalesce(p.notes,'')), lower(v.mid))>0 limit 1) as pid from (values $vals) v(mid)"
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
    if (Test-Path $DecFile) { foreach ($d in @((Get-Content -Raw -LiteralPath $DecFile -Encoding UTF8 | ConvertFrom-Json) | ForEach-Object { $_ })) { if ($d.mid) { $dec[[string]$d.mid] = $d } } }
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
