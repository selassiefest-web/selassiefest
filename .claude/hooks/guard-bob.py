#!/usr/bin/env python3
"""PreToolUse guard: NO email may be moved, renamed, deleted or overwritten in C:\\Users\\mkepr\\Downloads\\BOB.

Stephen's rule (Dec 6, 2026): an .eml leaves BOB only after it is proven logged by TWO methods AND Stephen says to file it.
This hook makes that mechanical. It runs for every Claude session and every agent in this repo.

Blocks (exit code 2, reason on stderr):
  * Bash / PowerShell commands that mention BOB and use a mutating verb (mv, move, Move-Item, rm, del, Remove-Item,
    ren, Rename-Item, shutil.move, os.remove, os.rename, unlink, rmtree, robocopy /MOV, git clean ...).
  * Bash / PowerShell commands that RUN a .py/.ps1/.bat/.js/.sh file whose text both mentions BOB and contains a
    mutating verb (so a script cannot do what a one-liner may not).
  * Write / Edit / NotebookEdit targeting a file inside BOB.
  * Any tool call that touches the approval file itself (only Stephen creates it, by hand).

Approval: Stephen creates C:\\Users\\mkepr\\Documents\\GitHub\\selassiefest\\.claude\\bob-move-approval.txt by hand.
First line: an expiry as YYYY-MM-DD HH:MM (local time). Remaining lines: the exact file names he approves, or the single
word ALL. Claude cannot create or edit that file (this hook blocks it). Reading BOB, copying out of BOB, and
creating new files in BOB\\archive-free locations is always allowed.
"""
import json, os, re, sys, datetime

REPO = r"C:\Users\mkepr\Documents\GitHub\selassiefest"
APPROVAL = os.path.join(REPO, ".claude", "bob-move-approval.txt")
BOB_RE = re.compile(r"downloads[\\/]+bob\b", re.I)
VERB_RE = re.compile(
    r"(?<![\w-])(mv|move|move-item|rm|del|erase|rmdir|rd|remove-item|ren|rename|rename-item|rmtree|unlink|"
    r"shutil\.move|os\.remove|os\.rename|os\.replace|os\.unlink|path\.rename|\.unlink\(|\.rename\(|"
    r"git\s+clean)(?![\w-])", re.I)
WRITEY_RE = re.compile(r"(>|(?<![\w-])(rm|mv|cp|tee|echo|printf|set-content|add-content|out-file|new-item|copy-item|move-item|"
                       r"remove-item|rename-item|del|ren|touch|sed|python|python3|node|perl|powershell|pwsh|bash|sh)(?![\w-]))", re.I)
ROBO_MOVE =re.compile(r"/mov(e)?\b", re.I)
# These two only ADD exported mail to BOB and move messages inside Outlook (Graph); they never delete from BOB.
SCRIPT_ALLOW = {"sort-partner-mail.ps1", "export-partnered-mail.ps1", "guard-bob.py", "test-guard-bob.py", "bob-reconcile.py"}
# a segment RUNS a script when it starts with an interpreter (python -I x.py, powershell -File x.ps1, node x.js, cmd /c x.bat ...)
INVOKE_RE = re.compile(r"^(?:&\s*|call\s+|start\s+(?:\"\"\s+)?)?(?:py|python[\d.]*|pythonw|node|powershell(?:\.exe)?|pwsh(?:\.exe)?|bash|sh|cmd(?:\.exe)?|cscript|wscript)\b", re.I)
QUOTED_RE =re.compile(r"[\"']([^\"'\n]+?\.(?:py|ps1|bat|cmd|js|mjs|sh))[\"']", re.I)
SCRIPT_RE = re.compile(r"""["']?([A-Za-z]:[\\/][^"'\s|;&]+?\.(?:py|ps1|bat|cmd|js|mjs|sh)|[^"'\s|;&]+?\.(?:py|ps1|bat|cmd|js|mjs|sh))["']?""", re.I)


def deny(msg):
    sys.stderr.write(
        "BLOCKED by .claude/hooks/guard-bob.py: " + msg + "\n"
        "Rule (Stephen, Dec 6, 2026): an email must NEVER be moved, renamed, archived or deleted from "
        "C:\\Users\\mkepr\\Downloads\\BOB unless (a) it is proven logged by TWO methods (Message-ID AND sender+date+substance, "
        "shown with row and activity id) AND (b) Stephen approves in writing (.claude\\bob-move-approval.txt, which only he creates). "
        "Do not work around this block; report it and continue with read-only work.\n")
    sys.exit(2)


def approved_names():
    """Return (None) if no valid approval, else set of names or {'ALL'}."""
    try:
        lines = [l.strip() for l in open(APPROVAL, encoding="utf-8").read().splitlines() if l.strip()]
        exp = datetime.datetime.strptime(lines[0], "%Y-%m-%d %H:%M")
        if datetime.datetime.now() > exp:
            return None
        return set(lines[1:]) or None
    except Exception:
        return None


def mutating(text):
    if not BOB_RE.search(text):
        return False
    if VERB_RE.search(text) or ROBO_MOVE.search(text):
        return True
    return False


def main():
    try:
        data = json.load(sys.stdin)
    except Exception:
        sys.exit(0)
    tool = data.get("tool_name", "")
    ti = data.get("tool_input", {}) or {}
    blob = json.dumps(ti)

    # the approval file is Stephen's alone
    if "bob-move-approval" in blob.lower() and tool not in ("Read", "Grep", "Glob"):
        _c = ti.get("command", "") or ""
        _p = (ti.get("file_path") or ti.get("notebook_path") or "").lower()
        _hit = bool(WRITEY_RE.search(_c)) if tool in ("Bash", "PowerShell") else ("bob-move-" in _p)
        if _hit:
            deny("the approval file bob-move-approval.txt can only be created by Stephen, by hand.")

    if tool in ("Write", "Edit", "NotebookEdit"):
        path = ti.get("file_path") or ti.get("notebook_path") or ""
        if BOB_RE.search(path):
            deny("writing/editing a file inside BOB (" + path + ").")
        sys.exit(0)

    if tool in ("Bash", "PowerShell"):
        cmd = ti.get("command", "") or ""
        if BOB_RE.search(data.get("cwd", "") or "") and not BOB_RE.search(cmd):
            cmd = "[cwd=BOB] " + (data.get("cwd", "") or "") + " :: " + cmd   # relative paths inside BOB count as BOB
        appr = approved_names()
        if mutating(cmd):
            if appr and ("ALL" in appr or all(n in cmd for n in appr)):
                sys.exit(0)
            deny("this command moves, renames, overwrites or deletes inside BOB: " + cmd[:300])
        # a script run from the command line must not hide a mutation
        cands = []
        for seg in re.split(r"\|\||&&|[|;\n]", cmd):
            seg = seg.strip()
            if INVOKE_RE.match(seg) or re.match(r"""^["']?[^\s"']+\.(?:py|ps1|bat|cmd|js|mjs|sh)\b""", seg, re.I):
                cands += [m.group(1) for m in QUOTED_RE.finditer(seg)] + [m.group(1) for m in SCRIPT_RE.finditer(seg)]
        for cand in cands:
            p = cand.replace("/", os.sep)
            if not os.path.isabs(p):
                p = os.path.join(REPO, p)
            try:
                if os.path.isfile(p) and os.path.getsize(p) < 2_000_000:
                    body = open(p, encoding="utf-8", errors="ignore").read()
                    if os.path.basename(p).lower() in SCRIPT_ALLOW:
                        continue
                    if mutating(body) and not (appr and "ALL" in appr):
                        deny("the script " + p + " mentions BOB and contains a move/rename/delete operation. "
                             "Make it read-only, or have Stephen approve.")
            except OSError:
                pass
    sys.exit(0)


if __name__ == "__main__":
    main()
