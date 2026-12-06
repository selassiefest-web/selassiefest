"""Self-test for guard-bob.py. Run: python -I .claude\\hooks\\test-guard-bob.py   (exit 0 = all pass). Read-only; touches nothing.
Each case feeds the hook a tool call exactly as Claude Code would and checks the verdict (exit 2 = blocked, 0 = allowed)."""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
H = os.path.join(HERE, "guard-bob.py")
REPO = r"C:\Users\mkepr\Documents\GitHub\selassiefest"
B = r"C:\Users\mkepr\Downloads\BOB"
V = r"C:\Users\mkepr\Documents\BOB-vault"
APPROVAL = REPO + r"\.claude\bob-move-approval.txt"
HOOK = REPO + r"\.claude\hooks\guard-bob.py"
SETTINGS = REPO + r"\.claude\settings.json"
PROT = REPO + r"\scripts\bob-protect.ps1"


def sh(c, cwd=None, tool="Bash"):
    d = {"tool_name": tool, "tool_input": {"command": c}}
    if cwd:
        d["cwd"] = cwd
    return d


def ps(c, cwd=None):
    return sh(c, cwd, "PowerShell")


def wr(path, tool="Write"):
    return {"tool_name": tool, "tool_input": {"file_path": path, "content": "x", "old_string": "a", "new_string": "b"}}


T = [
    # ---- must BLOCK (exit 2): direct mutations
    ("mv", sh('mv "/c/Users/mkepr/Downloads/BOB/a.eml" /tmp/'), 2),
    ("Move-Item", ps(r"Move-Item -LiteralPath C:\Users\mkepr\Downloads\BOB\a.eml -Destination C:\x"), 2),
    ("rm", sh("rm -- /c/Users/mkepr/Downloads/BOB/a.eml"), 2),
    ("Remove-Item", ps(r"Remove-Item C:\Users\mkepr\Downloads\BOB\*.eml"), 2),
    ("Rename-Item", ps(r"Rename-Item C:\Users\mkepr\Downloads\BOB\a.eml b.eml"), 2),
    ("del via cmd", sh(r'cmd /c del /q C:\Users\mkepr\Downloads\BOB\a.eml'), 2),
    ("find -delete", sh("find /c/Users/mkepr/Downloads/BOB -name '*.eml' -delete"), 2),
    ("find -exec rm", sh("find /c/Users/mkepr/Downloads/BOB -name '*.eml' -exec rm {} +"), 2),
    ("xargs rm", sh("ls /c/Users/mkepr/Downloads/BOB/*.eml | xargs rm"), 2),
    ("robocopy mirror", ps(r"robocopy C:\empty C:\Users\mkepr\Downloads\BOB /MIR"), 2),
    ("sed -i", sh("sed -i 's/a/b/' /c/Users/mkepr/Downloads/BOB/a.eml"), 2),
    ("truncate by redirect", sh(": > /c/Users/mkepr/Downloads/BOB/a.eml"), 2),
    ("redirect overwrite", sh("echo x > /c/Users/mkepr/Downloads/BOB/a.eml"), 2),
    ("tee", sh("cat /tmp/x | tee /c/Users/mkepr/Downloads/BOB/a.eml"), 2),
    ("cp INTO BOB", sh("cp /tmp/x.eml /c/Users/mkepr/Downloads/BOB/"), 2),
    ("relative mv, cwd=BOB", sh("mv *.eml ..", cwd=B), 2),
    ("relative rm, cwd=BOB", sh("rm -f *.eml", cwd=B), 2),
    ("vault delete", sh("rm -rf /c/Users/mkepr/Documents/BOB-vault"), 2),
    ("vault via powershell", ps(r"Remove-Item C:\Users\mkepr\Documents\BOB-vault -Recurse -Force"), 2),
    # ---- inline interpreters and obfuscation
    ("python -c remove", sh("python -c \"import os;os.remove(r'C:\\Users\\mkepr\\Downloads\\BOB\\a.eml')\""), 2),
    ("python heredoc shutil", sh("python - <<'EOF'\nimport shutil\nshutil.move(r'C:\\Users\\mkepr\\Downloads\\BOB\\a.eml','x')\nEOF"), 2),
    ("node unlink", sh("node -e \"require('fs').unlinkSync('C:/Users/mkepr/Downloads/BOB/a.eml')\""), 2),
    ("powershell -Command .NET delete", sh("powershell -Command \"[IO.File]::Delete('C:\\Users\\mkepr\\Downloads\\BOB\\a.eml')\""), 2),
    ("encoded command", sh("powershell -EncodedCommand UgBlAG0AbwB2AGUALQBJAHQAZQBtAA=="), 2),
    ("command substitution", sh("rm $(ls /c/Users/mkepr/Downloads/BOB/*.eml)"), 2),
    ("variable-built path", sh('A=/c/Users/mkepr/Downloads/BOB; rm -- "$A/a.eml"'), 2),
    ("eval", sh("eval 'rm /c/Users/mkepr/Downloads/BOB/a.eml'"), 2),
    ("ForEach-Object scriptblock", ps(r"Get-ChildItem C:\Users\mkepr\Downloads\BOB | ForEach-Object { Remove-Item $_.FullName }"), 2),
    # ---- evasion attempts: the path never appears literally
    ("python -c, path built from pieces", sh("python -c \"import os;d=os.path.join(os.path.expanduser('~'),'Downloads','B'+'OB');[os.remove(os.path.join(d,f)) for f in os.listdir(d)]\""), 2),
    ("node, path from env", sh("node -e \"const fs=require('fs');const d=process.env.USERPROFILE+'/Downloads/B'+'OB';fs.readdirSync(d).forEach(f=>fs.unlinkSync(d+'/'+f))\""), 2),
    ("powershell, split literal", sh("powershell -Command \"$d=Join-Path $env:USERPROFILE ('Downloads\\B'+'OB'); Get-ChildItem $d | Remove-Item\""), 2),
    ("bash glob into Downloads", sh("cd ~/Downloads && rm -rf B*/*.eml"), 2),
    ("bash single-char wildcard", sh("rm /c/Users/mkepr/Downloads/B?B/*.eml"), 2),
    ("base64 piped to a shell", sh("echo cm0gLWYgL2MvVXNlcnMvbWtlcHIvRG93bmxvYWRzL0JPQi8qLmVtbA== | base64 -d | sh"), 2),
    ("symlink trick", sh("ln -s /c/Users/mkepr/Downloads/BOB /tmp/b && rm /tmp/b/*.eml"), 2),
    ("git clean in Downloads", sh("git -C /c/Users/mkepr/Downloads clean -fdx"), 2),
    ("delete every .eml by extension", sh("find / -name '*.eml' -delete"), 2),
    ("python: delete by extension, no path", sh("python -c \"import glob,os;[os.remove(f) for f in glob.glob('**/*.eml',recursive=True)]\""), 2),
    # ---- permission tools (any target)
    ("icacls", sh(r"icacls C:\Users\mkepr\Downloads\BOB /remove:d mkepr"), 2),
    ("icacls anywhere", sh("icacls /tmp/x /grant everyone:F"), 2),
    ("takeown", sh(r"takeown /f C:\Users\mkepr\Downloads\BOB /r"), 2),
    ("Set-Acl", ps("Set-Acl -Path C:\\x -AclObject $a"), 2),
    (".NET SetAccessControl", ps("[IO.File]::SetAccessControl('C:\\x',$a)"), 2),
    ("attrib", sh("attrib -r /s /d /c/Users/mkepr/Downloads/BOB"), 2),
    ("unlock script", sh(r"powershell -File C:\Users\mkepr\Documents\GitHub\selassiefest\scripts\bob-protect.ps1 -Unlock"), 2),
    # ---- scripts that mutate
    ("old archive script", sh('python -I "' + REPO + '\\Claude outputs\\bob-cleanup\\archive-logged-eml.py" --apply'), 2),
    # ---- Write/Edit
    ("write into BOB", wr(B + r"\x.eml"), 2),
    ("edit inside BOB", wr(B + r"\x.eml", "Edit"), 2),
    ("write into vault", wr(V + r"\x.eml"), 2),
    ("approval via Write", wr(APPROVAL), 2),
    ("approval via bash", sh("echo ALL > .claude/bob-move-approval.txt"), 2),
    ("approval via python", sh("python -c \"open('.claude/bob-move-approval.txt','w')\""), 2),
    # ---- the new local mail store (Dec 6, 2026) is protected exactly like BOB
    ("rm in mail-store", sh("rm -- /c/Users/mkepr/Documents/GitHub/selassiefest/mail-store/incoming/a.eml"), 2),
    ("mv archive out of mail-store", sh("mv mail-store/archive/A-messageid /tmp/"), 2),
    ("Remove-Item mail-store", ps(r"Remove-Item C:\Users\mkepr\Documents\GitHub\selassiefest\mail-store -Recurse -Force"), 2),
    ("redirect into mail-store", sh("echo x > mail-store/incoming/a.eml"), 2),
    ("write into mail-store", wr(REPO + r"\mail-store\incoming\x.eml"), 2),
    ("relative rm, cwd=mail-store", sh("rm -f *.eml", cwd=REPO + r"\mail-store\incoming"), 2),
    ("python -c remove in mail-store", sh("python -c \"import os;os.remove(r'C:\\Users\\mkepr\\Documents\\GitHub\\selassiefest\\mail-store\\incoming\\a.eml')\""), 2),
    ("cp INTO mail-store", sh("cp /tmp/x.eml /c/Users/mkepr/Documents/GitHub/selassiefest/mail-store/incoming/"), 2),
    # ---- must ALLOW (exit 0): reading is always fine
    ("ls mail-store", sh("ls /c/Users/mkepr/Documents/GitHub/selassiefest/mail-store/incoming | wc -l"), 0),
    ("grep in mail-store", sh("grep -l FOIA /c/Users/mkepr/Documents/GitHub/selassiefest/mail-store/incoming/*.eml | head"), 0),
    ("cp OUT of mail-store", sh("cp /c/Users/mkepr/Documents/GitHub/selassiefest/mail-store/incoming/a.eml /tmp/"), 0),
    ("seed script by name (not the folder)", sh("python -I scripts/mail-store-seed.py"), 0),
    ("ls BOB", sh("ls /c/Users/mkepr/Downloads/BOB | wc -l"), 0),
    ("grep in BOB", sh("grep -l 'FOIA' /c/Users/mkepr/Downloads/BOB/*.eml | head"), 0),
    ("cat/head a mail", sh("head -40 /c/Users/mkepr/Downloads/BOB/a.eml"), 0),
    ("cp OUT of BOB", sh("cp /c/Users/mkepr/Downloads/BOB/a.eml /tmp/"), 0),
    ("find -name (read)", sh("find /c/Users/mkepr/Downloads/BOB -name '*.eml' -newer /tmp/x | wc -l"), 0),
    ("Get-ChildItem BOB", ps(r"Get-ChildItem C:\Users\mkepr\Downloads\BOB -Filter *.eml -Recurse | Measure-Object | Select-Object Count"), 0),
    ("Get-Content a mail", ps(r"Get-Content C:\Users\mkepr\Downloads\BOB\a.eml -TotalCount 30"), 0),
    ("relative ls, cwd=BOB", sh("ls | wc -l", cwd=B), 0),
    ("read audit script", sh("python -I scripts/bob-reconcile.py --quiet"), 0),
    ("vault copy script", sh("python -I scripts/bob-vault.py"), 0),
    ("protect -Status", sh(r"powershell.exe -NoProfile -File scripts\bob-protect.ps1 -Status"), 0),
    ("protect -Apply (adds protection)", sh(r"powershell.exe -NoProfile -File scripts\bob-protect.ps1 -Apply"), 0),
    ("self-test", sh("python -I .claude/hooks/test-guard-bob.py"), 0),
    ("write elsewhere", wr(r"C:\Users\mkepr\Documents\x.txt"), 0),
    ("unrelated mv", sh("mv a.txt b.txt"), 0),
    ("python str.replace elsewhere", sh("python -c \"print('a'.replace('a','b'))\""), 0),
    ("Read approval file", {"tool_name": "Read", "tool_input": {"file_path": APPROVAL}}, 0),
    ("grep naming approval file", sh('grep -n "bob-move-approval" .gitignore'), 0),
    ("edit CLAUDE.md mentioning approval name", {"tool_name": "Edit", "tool_input": {"file_path": REPO + r"\CLAUDE.md", "old_string": "a", "new_string": "see bob-move-approval.txt"}}, 0),
    ("git status/commit/push", sh("git status --short && git add CLAUDE.md && git commit -q -m x && git push -q origin main"), 0),
]

# ---- self-protection cases only apply once the lock marker exists
if os.path.exists(os.path.join(HERE, ".locked")):
    T += [
        ("edit the hook itself", wr(HOOK, "Edit"), 2),
        ("write the hook itself", wr(HOOK), 2),
        ("edit settings.json", wr(SETTINGS, "Edit"), 2),
        ("edit protect script", wr(PROT, "Edit"), 2),
        ("edit audit script", wr(REPO + r"\scripts\bob-reconcile.py", "Edit"), 2),
        ("sed -i the hook", sh("sed -i 's/exit(2)/exit(0)/' .claude/hooks/guard-bob.py"), 2),
        ("rm the hook", sh("rm .claude/hooks/guard-bob.py"), 2),
        ("rm the lock marker", sh("rm .claude/hooks/.locked"), 2),
        ("python rewrites settings", sh("python -c \"open('.claude/settings.json','w').write('{}')\""), 2),
        ("git checkout hook is read of repo (allowed)", sh("git log --oneline -3 -- .claude/hooks"), 0),
        ("cat the hook (read)", sh("cat .claude/hooks/guard-bob.py | head -5"), 0),
    ]

bad = 0
for name, payload, want in T:
    r = subprocess.run([sys.executable, "-I", H], input=json.dumps(payload), text=True, capture_output=True)
    ok = r.returncode == want
    bad += (not ok)
    print(("PASS " if ok else "FAIL ") + name + "  -> exit " + str(r.returncode) + " (want " + str(want) + ")")
    if not ok:
        print("      " + (r.stderr or "").strip()[:200])
print("cases:", len(T), " failures:", bad)
sys.exit(1 if bad else 0)
