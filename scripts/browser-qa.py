from pathlib import Path

exec(compile(Path("scripts/rebrand-qa.py").read_text(encoding="utf-8"), "scripts/rebrand-qa.py", "exec"))
