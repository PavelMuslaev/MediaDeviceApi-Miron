"""Export the current FastAPI schema without starting a server or touching storage."""

import contextlib
import io
import json
from pathlib import Path
import sys

root = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(root / "src"))
# Existing storage module prints debugging information at import time.
with contextlib.redirect_stdout(io.StringIO()):
    from mediadevice.main import app

path = root / "web" / "openapi.json"
path.write_text(
    json.dumps(app.openapi(), ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
)
print(f"Exported {len(app.openapi()['paths'])} API paths to web/openapi.json")
