#!/usr/bin/env python3
r"""PreToolUse guard (layer 2 of 3) for saved mail. Layer 1 is the operating-system deny on the files themselves
(scripts\bob-protect.ps1); layer 3 is the verified copy in C:\Users\mkepr\Documents\BOB-vault (scripts\bob-vault.py).

Stephen's rule (Dec 6, 2026): an email must NEVER be moved, renamed, archived, deleted or overwritten in
C:\Users\mkepr\Downloads\BOB (or its vault copy) unless it is proven logged by TWO methods AND Stephen approves in writing.

This hook is DEFAULT-DENY for anything that touches mail. A shell command that mentions BOB / the vault (or runs with BOB
as its working folder) is allowed only if every part of it is on a read-only list. Also blocked, for any target:
  * permission/ownership tools (icacls, takeown, Set-Acl, SetAccessControl, attrib ...): they could lift layer 1;
  * encoded or evaluated command text (-EncodedCommand, eval, iex, command substitution) when mail is involved;
  * inline interpreter code (python -c, heredocs, node -e, powershell -Command) containing a file-mutating API when mail is involved;
  * scripts that are run and contain a mail-folder mutation;
  * Write/Edit inside the mail folders, and any write to the approval file;
  * once .claude\hooks\.locked exists: any edit of this hook, its tests, .claude\settings.json, scripts\bob-*, or the lock marker.

Approval file (only Stephen creates it, by hand): C:\Users\mkepr\Documents\GitHub\selassiefest\.claude\bob-move-approval.txt
  line 1 = expiry "YYYY-MM-DD HH:MM" (local); other lines: exact file names, or ALL (mail), or HOOKS (edit protected code), or ACL (permission tools).
Exit 2 = blocked (reason on stderr), exit 0 = allowed. Reading, copying out of BOB, and normal repo work are never blocked.
"""
import datetime, json, os, re, sys

REPO = r"C:\Users\mkepr\Documents\GitHub\selassiefest"
HOOKDIR = os.path.join(REPO, ".claude", "hooks")
APPROVAL = os.path.join(REPO, ".claude", "bob-move-approval.txt")
LOCK = os.path.join(HOOKDIR, ".locked")
SCRIPTS = os.path.join(REPO, "scripts")

MAIL_RE = re.compile(r"downloads[\\/]+bob(?![\w-])|documents[\\/]+bob-vault(?![\w])|(?<![\w.\\/-])bob(?![\w.-])|"
                     r"(?<![\w-])mail-store(?=[\\/]|$|[\s\"'])", re.I)
PROTECTED_RE = re.compile(r"\.claude[\\/]+(hooks([\\/]|$|\s|['\"])|settings(\.local)?\.json)|scripts[\\/]+(bob-[\w.-]+|test-bob-protect\.py)|"
                          r"(?<![\w/\\-])(guard-bob\.py|test-guard-bob\.py|bob-protect\.ps1|bob-reconcile\.py|bob-vault\.py)\b", re.I)

VERB_RE = re.compile(
    r"(?<![\w-])(mv|move|move-item|mi|rm|del|erase|rmdir|rd|remove-item|ri|ren|rename|rename-item|rni|rmtree|unlink|"
    r"shutil\.move|os\.remove|os\.rename|os\.replace|os\.unlink|path\.rename|\.unlink\(|\.rename\(|git\s+clean|truncate|shred)(?![\w-])", re.I)
ROBO_RE = re.compile(r"/mov(e)?\b|/mir\b|/purge\b", re.I)
ACL_RE = re.compile(r"(?<![\w-])(icacls|cacls|takeown|set-acl|setaccesscontrol|addaccessrule|removeaccessrule|setaccessrule|"
                    r"setaccessruleprotection|setsecuritydescriptor|setfilesecurity|setnamedsecurityinfo|attrib|fsutil|cipher|"
                    r"mklink|subst|mountvol|diskpart|sc\s+config)(?![\w-])", re.I)
DANGEROUS_TEXT = re.compile(r"\$\(|`|<\(|(?<![\w-])(eval|iex|invoke-expression|-encodedcommand|-enc|-e\s+[A-Za-z0-9+/=]{20,})(?![\w-])", re.I)
INLINE_MUT = re.compile(
    r"os\.(remove|unlink|rename|replace|rmdir|removedirs|truncate)|shutil\.|rmtree|\.unlink\(|\.rename\(|\.rmdir\(|\.truncate\(|"
    r"unlinksync|renamesync|rmsync|fs\.(unlink|rename|rm|rmdir|truncate)|remove-item|move-item|rename-item|clear-content|"
    r"\[io\.(file|directory)\]::(delete|move|replace)|\.delete\(|system\(|subprocess|os\.system|popen|"
    r"(?<![\w-])(rm|mv|del|erase|rmdir)\s", re.I)

READ_CMDS = {"ls", "dir", "cat", "type", "head", "tail", "wc", "grep", "egrep", "fgrep", "rg", "find", "stat", "file", "du", "df", "sort",
             "uniq", "cut", "awk", "sed", "tr", "xxd", "od", "strings", "sha256sum", "md5sum", "cksum", "basename", "dirname", "cygpath",
             "realpath", "readlink", "pwd", "cd", "pushd", "popd", "echo", "printf", "true", "false", "test", "[", "date", "whoami",
             "which", "where", "env", "less", "more", "tree", "diff", "cmp", "comm", "join", "paste", "column", "nl", "fold", "rev", "seq",
             "sleep", "exit", "time", "set", "export", "unset", "local", "read", "yes",
             "get-childitem", "gci", "get-content", "gc", "get-item", "gi", "get-itemproperty", "gp", "select-string", "sls", "test-path",
             "measure-object", "measure", "resolve-path", "rvpa", "get-filehash", "get-location", "gl", "set-location", "sl", "push-location",
             "pop-location", "select-object", "select", "where-object", "where", "sort-object", "group-object", "format-table", "ft",
             "format-list", "fl", "out-string", "out-host", "write-host", "write-output", "write", "convertto-json", "convertfrom-json",
             "get-command", "get-date", "split-path", "join-path", "foreach-object", "foreach", "%", "?", "get-process", "get-acl"}
GIT_SAFE = {"status", "diff", "log", "show", "add", "commit", "push", "ls-files", "check-ignore", "rev-parse", "fetch", "blame", "branch",
            "remote", "describe", "shortlog", "ls-tree", "cat-file", "rev-list", "config", "diff-tree", "show-ref", "tag", "stash list"}
INTERP = {"py", "python", "python3", "pythonw", "node", "powershell", "pwsh", "bash", "sh", "cmd", "cscript", "wscript", "perl", "ruby"}
SCRIPT_ALLOW = {"sort-partner-mail.ps1", "export-partnered-mail.ps1", "guard-bob.py", "test-guard-bob.py", "bob-reconcile.py",
                "bob-vault.py", "bob-protect.ps1", "test-bob-protect.py", "mail-store-seed.py"}
QUOTED_RE = re.compile(r"[\"']([^\"'\n]+?\.(?:py|ps1|bat|cmd|js|mjs|sh))[\"']", re.I)
SCRIPT_RE = re.compile(r"(?:^|[\s\"'])((?:[A-Za-z]:)?[^\s\"'|;&<>]+?\.(?:py|ps1|bat|cmd|js|mjs|sh))(?=$|[\s\"'|;&<>])", re.I)
TOKEN_RE = re.compile(r"\"[^\"]*\"|'[^']*'|\S+")


def deny(msg):
    sys.stderr.write(
        "BLOCKED by .claude/hooks/guard-bob.py: " + msg + "\n"
        "Rule (Stephen, Dec 6, 2026): an email must NEVER be moved, renamed, archived, deleted or overwritten in "
        "C:\\Users\\mkepr\\Downloads\\BOB (or its vault) unless (a) it is proven logged by TWO methods (Message-ID AND "
        "sender+date+substance, shown with row and activity id) AND (b) Stephen approves in writing "
        "(.claude\\bob-move-approval.txt, which only he creates). Do not work around this block; report it and continue read-only.\n")
    sys.exit(2)


def approval():
    """-> set of approved tokens, or empty set if no valid (unexpired) approval file."""
    try:
        lines = [l.strip() for l in open(APPROVAL, encoding="utf-8").read().splitlines() if l.strip()]
        if datetime.datetime.now() > datetime.datetime.strptime(lines[0], "%Y-%m-%d %H:%M"):
            return set()
        return set(lines[1:])
    except Exception:
        return set()


DYN_RE = re.compile(r"downloads|userprofile|expanduser|\bhome\b|listdir|readdir|scandir|glob|os\.walk|get-childitem|(?<![\w-])gci(?![\w-])|\.eml|process\.env|os\.environ|\$env:", re.I)


def approved_all_names(appr):
    return "ALL" in appr


def locked():
    return os.path.exists(LOCK)


def first_token(seg):
    s = seg.strip()
    s = re.sub(r"^(\s*(\w+=\S*|\$\w+\s*=\s*\S+)\s+)+", "", s)          # leading VAR=value
    s = re.sub(r"^(&\s*|call\s+|nohup\s+|command\s+|builtin\s+)", "", s, flags=re.I)
    m = TOKEN_RE.match(s)
    if not m:
        return "", s
    tok = m.group(0).strip("\"'")
    tok = os.path.basename(tok.replace("\\", "/")).lower()
    tok = re.sub(r"\.(exe|cmd|bat)$", "", tok)
    return tok, s


def segments(cmd):
    return [x for x in re.split(r"\|\||&&|;|\||\n|(?<![&>\d])&(?!&|\d)", cmd) if x.strip()]


def script_ok(path, appr):
    """A script that is RUN may not contain a mail-folder mutation (unless it is one of our reviewed repo scripts)."""
    p = path.replace("/", os.sep)
    if not os.path.isabs(p):
        p = os.path.join(REPO, p)
    base = os.path.basename(p).lower()
    inside_repo = os.path.abspath(p).lower().startswith((SCRIPTS.lower() + os.sep, HOOKDIR.lower() + os.sep, REPO.lower() + os.sep + "sort-partner", REPO.lower() + os.sep + "export-partnered"))
    if base in SCRIPT_ALLOW and inside_repo:
        return True
    try:
        if os.path.isfile(p) and os.path.getsize(p) < 3_000_000:
            body = open(p, encoding="utf-8", errors="ignore").read()
            if MAIL_RE.search(body) and (VERB_RE.search(body) or ROBO_RE.search(body)):
                return False
    except OSError:
        pass
    return True


def check_shell(cmd, cwd, appr):
    """Default-deny for a shell command that touches mail or protected code."""
    for seg in segments(cmd):
        tok, s = first_token(seg)
        if tok == "" or re.fullmatch(r"\s*(\w+=\S*\s*)+", s) or re.fullmatch(r"\s*\$\w+\s*=.*", s):
            continue                                                      # pure assignment
        # redirects may not target mail / protected code, nor an unresolvable variable
        for r in re.finditer(r">>?\s*([^\s|;&]+)", s):
            tgt = r.group(1).strip("\"'")
            if tgt.startswith(("&", "/dev/null", "$null", "NUL", "nul")) or tgt in ("1", "2"):
                continue
            if MAIL_RE.search(tgt) or PROTECTED_RE.search(tgt) or tgt.startswith(("$", "%", "~")) or not os.path.isabs(tgt.replace("/c/", "C:/")) and MAIL_RE.search(cwd or ""):
                return "redirect writes to a mail/protected location or an unresolved path: " + tgt
        if tok in INTERP:
            inline = re.search(r"(?<![\w-])-(c|command|e|eval)(?![\w-])|\s-\s*$|<<", s, re.I) or not (QUOTED_RE.search(s) or SCRIPT_RE.search(s))
            if inline:
                if INLINE_MUT.search(cmd):
                    return "inline interpreter code contains a file-mutating operation"
                if PROTECTED_RE.search(cmd) and re.search(r"open\([^)]*['\"][wax+]|\.write|write_text|writefile|set-content|out-file|add-content|\[io\.file\]::write|>\s*\S", cmd, re.I):
                    return "inline interpreter code writes to protected code"
                continue
            for m in list(QUOTED_RE.finditer(s)) + list(SCRIPT_RE.finditer(s)):
                if not script_ok(m.group(1), appr):
                    return "script " + m.group(1) + " contains a mail-folder mutation"
            if re.search(r"bob-protect", s, re.I) and re.search(r"-unlock", s, re.I):
                return "only Stephen may run bob-protect.ps1 -Unlock"
            continue
        if tok == "git":
            parts = [t.strip("\"'") for t in TOKEN_RE.findall(s)][1:]
            while parts and (parts[0].startswith("-") or parts[0] in ("-C",)):
                parts = parts[2:] if parts[0] == "-C" else parts[1:]
            sub = parts[0] if parts else ""
            if sub not in GIT_SAFE:
                return "git " + sub + " is not on the read-only/commit list for this location"
            continue
        if tok in ("cp", "copy", "copy-item", "xcopy"):
            args = [t.strip("\"'") for t in TOKEN_RE.findall(s)][1:]
            args = [a for a in args if not a.startswith("-") and not re.fullmatch(r"/[A-Za-z]{1,8}(:\S*)?", a)]
            if args and (MAIL_RE.search(args[-1]) or PROTECTED_RE.search(args[-1])) and len(args) > 1:
                return "copy INTO a protected location: " + args[-1]
            if len(args) == 1 and (MAIL_RE.search(cwd or "")):
                return "copy into the working folder (BOB)"
            continue
        if tok in READ_CMDS:
            if tok == "find" and re.search(r"-(delete|exec|execdir|ok|okdir|fprint\w*|fls)\b", s):
                return "find with an action that changes files"
            if tok == "sed" and re.search(r"(^|\s)-\w*i", s):
                return "sed -i edits files in place"
            if tok == "awk" and re.search(r"system\(|\|\s*getline|>", s):
                return "awk can run commands or write files"
            if tok == "sort" and re.search(r"\s-o\b|--output", s):
                return "sort -o writes a file"
            if tok in ("foreach-object", "foreach", "%", "?") and (VERB_RE.search(s) or INLINE_MUT.search(s)):
                return "script block contains a mutation"
            continue
        return "'" + tok + "' is not on the read-only list for mail/protected locations"
    return None


def main():
    try:
        data = json.load(sys.stdin)
    except Exception:
        sys.exit(0)
    tool = data.get("tool_name", "")
    ti = data.get("tool_input", {}) or {}
    cwd = data.get("cwd", "") or ""
    appr = approval()
    blob = json.dumps(ti)

    # ---------------- file-edit tools ----------------
    if tool in ("Write", "Edit", "NotebookEdit", "MultiEdit"):
        path = (ti.get("file_path") or ti.get("notebook_path") or "")
        if "bob-move-approval" in os.path.basename(path).lower():
            deny("the approval file can only be created by Stephen, by hand.")
        if MAIL_RE.search(path):
            deny("writing/editing a file inside the mail folder or its vault (" + path + ").")
        if locked() and PROTECTED_RE.search(path) and "HOOKS" not in appr:
            deny("the guard, its tests, settings and the protection scripts are locked; only Stephen can unlock (HOOKS approval or removing .claude\\hooks\\.locked) (" + path + ").")
        sys.exit(0)

    if tool not in ("Bash", "PowerShell"):
        sys.exit(0)

    cmd = ti.get("command", "") or ""

    # approval file: shell may read it, never write it
    if "bob-move-approval" in cmd.lower():
        for seg in segments(cmd):
            t, s = first_token(seg)
            if t not in {"grep", "egrep", "rg", "cat", "type", "ls", "dir", "test", "get-content", "gc", "test-path", "select-string", "sls", "head", "tail", "wc", "git"} or ">" in s:
                deny("the approval file can only be created by Stephen, by hand.")

    # permission tools can lift the OS-level protection
    if ACL_RE.search(cmd) and "ACL" not in appr:
        deny("permission/ownership tools (icacls, takeown, Set-Acl, SetAccessControl, attrib ...) are blocked: they could lift the OS-level protection of saved mail.")
    if re.search(r"bob-protect", cmd, re.I) and re.search(r"-unlock", cmd, re.I):
        deny("only Stephen may run bob-protect.ps1 -Unlock.")
    if re.search(r"-encodedcommand|(?<![\w-])-enc(?![\w-])", cmd, re.I) and (MAIL_RE.search(cmd) or PROTECTED_RE.search(cmd) or re.search(r"powershell|pwsh", cmd, re.I)):
        deny("encoded PowerShell is not allowed.")

    # ---- evasion nets that do not depend on the mail path appearing literally ----
    if not approved_all_names(appr):
        if re.search(r"\.eml\b", cmd, re.I) and (VERB_RE.search(cmd) or INLINE_MUT.search(cmd) or re.search(r"-delete\b", cmd)):
            deny("deleting/moving/renaming by the .eml extension is blocked: it could reach saved mail without naming the folder.")
        if re.search(r"base64\s+(-d|--decode)|frombase64string|certutil[^|;&]*-decode", cmd, re.I) and re.search(r"\|\s*(sh|bash|zsh|python\d?|pwsh|powershell)\b|iex|invoke-expression|eval", cmd, re.I):
            deny("decoding text and running it is blocked.")
        if re.search(r"(?<![\w-])git\b[^|;&]*\bclean\b", cmd, re.I) and not re.search(r"(?<![\w-])-\w*n\b|--dry-run", cmd):
            deny("git clean can delete untracked files, including mail copies.")
        for seg in segments(cmd):
            t, s = first_token(seg)
            if t in INTERP and (re.search(r"(?<![\w-])-(c|command|e|eval)(?![\w-])|<<|\s-\s*$", s, re.I) or "<<" in cmd) and INLINE_MUT.search(cmd) and DYN_RE.search(cmd):
                deny("inline interpreter code that deletes/moves/renames files and builds or searches paths could reach saved mail. Put it in a reviewed script file instead.")

    mail = bool(MAIL_RE.search(cmd) or MAIL_RE.search(cwd))
    prot = bool(PROTECTED_RE.search(cmd)) and locked() and "HOOKS" not in appr
    unknown_glob = bool(re.search(r"downloads", cmd, re.I)) and bool(VERB_RE.search(cmd)) and bool(re.search(r"[*?\[]|\.\.", cmd))
    approved_all = "ALL" in appr

    if (mail and not approved_all) or prot or unknown_glob:
        if (mail or unknown_glob) and (VERB_RE.search(cmd) or ROBO_RE.search(cmd)) and not approved_all:
            deny("this command moves, renames, overwrites or deletes where saved mail lives: " + cmd[:240])
        if (mail or prot) and DANGEROUS_TEXT.search(cmd):
            deny("command substitution / eval / encoded text is not allowed where saved mail or protected code is involved.")
        why = check_shell(cmd, cwd, appr)
        if why:
            deny(why + " | command: " + cmd[:240])
        if unknown_glob:
            deny("a Downloads path with a wildcard and a mutating verb could reach saved mail: " + cmd[:240])

    # scripts that are run must not hide a mutation (even when the command line itself does not name the mail folder)
    for seg in segments(cmd):
        t, s = first_token(seg)
        if t in INTERP or re.match(r"^[\"']?[^\s\"']+\.(py|ps1|bat|cmd|js|mjs|sh)\b", s, re.I):
            for m in list(QUOTED_RE.finditer(s)) + list(SCRIPT_RE.finditer(s)):
                if not script_ok(m.group(1), appr) and not approved_all:
                    deny("the script " + m.group(1) + " mentions saved mail and contains a move/rename/delete operation. Make it read-only, or have Stephen approve.")
    sys.exit(0)


if __name__ == "__main__":
    main()
