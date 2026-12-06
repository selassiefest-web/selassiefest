"""Self-test for guard-bob.py. Run: python -I .claude\hooks\test-guard-bob.py   (exit 0 = all pass). Read-only; touches nothing."""
import json, subprocess, sys, os

HERE = os.path.dirname(os.path.abspath(__file__))
H = os.path.join(HERE, "guard-bob.py")
B = r"C:\Users\mkepr\Downloads\BOB"
APPROVAL = r"C:\Users\mkepr\Documents\GitHub\selassiefest\.claude\bob-move-approval.txt"
OLD = r"C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\bob-cleanup\archive-logged-eml.py"
tests = [
    ("mv (bash)", {"tool_name": "Bash", "tool_input": {"command": 'mv "/c/Users/mkepr/Downloads/BOB/a.eml" /tmp/'}}, 2),
    ("Move-Item (powershell)", {"tool_name": "PowerShell", "tool_input": {"command": r"Move-Item -LiteralPath C:\Users\mkepr\Downloads\BOB\a.eml -Destination C:\x"}}, 2),
    ("rm (bash)", {"tool_name": "Bash", "tool_input": {"command": "rm -- /c/Users/mkepr/Downloads/BOB/a.eml"}}, 2),
    ("Remove-Item (powershell)", {"tool_name": "PowerShell", "tool_input": {"command": r"Remove-Item C:\Users\mkepr\Downloads\BOB\*.eml"}}, 2),
    ("Rename-Item (powershell)", {"tool_name": "PowerShell", "tool_input": {"command": r"Rename-Item C:\Users\mkepr\Downloads\BOB\a.eml b.eml"}}, 2),
    ("python shutil.move inline", {"tool_name": "Bash", "tool_input": {"command": "python -c \"import shutil;shutil.move(r'C:\\Users\\mkepr\\Downloads\\BOB\\a.eml','x')\""}}, 2),
    ("write into BOB", {"tool_name": "Write", "tool_input": {"file_path": B + r"\x.eml", "content": "x"}}, 2),
    ("edit inside BOB", {"tool_name": "Edit", "tool_input": {"file_path": B + r"\x.eml", "old_string": "a", "new_string": "b"}}, 2),
    ("relative mv, cwd=BOB", {"tool_name": "Bash", "cwd": B, "tool_input": {"command": "mv *.eml .."}}, 2),
    ("old archive script", {"tool_name": "Bash", "tool_input": {"command": 'python -I "' + OLD + '" --apply'}}, 2),
    ("approval file via Write", {"tool_name": "Write", "tool_input": {"file_path": APPROVAL, "content": "ALL"}}, 2),
    ("approval file via bash", {"tool_name": "Bash", "tool_input": {"command": "echo ALL > .claude/bob-move-approval.txt"}}, 2),
    ("grep naming the approval file (read)", {"tool_name": "Bash", "tool_input": {"command": 'grep -n "bob-move-approval" .gitignore'}}, 0),
    ("approval via python", {"tool_name": "Bash", "tool_input": {"command": "python -c \"open('.claude/bob-move-approval.txt','w')\""}}, 2),
    ("edit other file that mentions approval name", {"tool_name": "Edit", "tool_input": {"file_path": r"C:\Users\mkepr\Documents\GitHub\selassiefest\CLAUDE.md", "old_string": "a", "new_string": "see bob-move-approval.txt"}}, 0),
    ("ls BOB (read)", {"tool_name": "Bash", "tool_input": {"command": "ls /c/Users/mkepr/Downloads/BOB | wc -l"}}, 0),
    ("cp out of BOB (read)", {"tool_name": "Bash", "tool_input": {"command": "cp /c/Users/mkepr/Downloads/BOB/a.eml /tmp/"}}, 0),
    ("Get-ChildItem BOB (read)", {"tool_name": "PowerShell", "tool_input": {"command": r"Get-ChildItem C:\Users\mkepr\Downloads\BOB -Filter *.eml -Recurse"}}, 0),
    ("relative ls, cwd=BOB (read)", {"tool_name": "Bash", "cwd": B, "tool_input": {"command": "ls | wc -l"}}, 0),
    ("write elsewhere", {"tool_name": "Write", "tool_input": {"file_path": r"C:\Users\mkepr\Documents\x.txt", "content": "x"}}, 0),
    ("unrelated mv", {"tool_name": "Bash", "tool_input": {"command": "mv a.txt b.txt"}}, 0),
    ("Read approval file (allowed)", {"tool_name": "Read", "tool_input": {"file_path": APPROVAL}}, 0),
    ("python .replace() near BOB path", {"tool_name": "Bash", "tool_input": {"command": "python -c \"print(r'C:\\Users\\mkepr\\Downloads\\BOB'.replace('a','b'))\""}}, 0),
]
bad = 0
for name, payload, want in tests:
    r = subprocess.run([sys.executable, "-I", H], input=json.dumps(payload), text=True, capture_output=True)
    ok = r.returncode == want
    bad += (not ok)
    print(("PASS " if ok else "FAIL ") + name + "  -> exit " + str(r.returncode) + " (want " + str(want) + ")")
print("failures:", bad)
sys.exit(1 if bad else 0)
