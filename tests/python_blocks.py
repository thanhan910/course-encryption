"""Run every Python example in the lectures and compare its output with the comments beside print().

Needs Python 3.11 or later and the `cryptography` package: python3 tests/python_blocks.py
"""
import re
import subprocess
import sys
from pathlib import Path

failed = count = 0
for path in sorted((Path(__file__).parent.parent / "lectures").glob("*.md")):
    for code in re.findall(r"^```python\n(.*?)^```$", path.read_text("utf-8"), re.S | re.M):
        count += 1
        run = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, timeout=120)
        expected = []
        for line in code.split("\n"):
            # Either "print(...)  # output" or, for several lines, comment lines after the code.
            match = re.match(r"\s*print\(.*\)\s+# (.*)$", line) or re.match(r"# (.*)$", line)
            if match:
                expected.append(match.group(1))
        if run.returncode or run.stdout.strip().split("\n") != expected:
            failed += 1
            print(path.name, code[:60], "got", run.stdout, "expected", expected, run.stderr[-300:], sep="\n")
print(f"{count} examples, {failed} failed")
sys.exit(bool(failed))
