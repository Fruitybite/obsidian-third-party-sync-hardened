"""Create the six-file Obsidian installation archive from verified build files."""
from pathlib import Path
import json
import zipfile

root = Path(__file__).resolve().parent.parent
manifest = json.loads((root / "manifest.json").read_text())
archive = root / "dist" / f"{manifest['id']}-{manifest['version']}.zip"
archive.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED) as output:
    for name in ["main.js", "manifest.json", "styles.css"]:
        output.write(root / name, f"{manifest['id']}/{name}")
    for name, source in [
        ("INSTALL_KO.md", "docs/INSTALL_KO.md"),
        ("LICENSE", "LICENSE"),
        ("SHA256SUMS.txt", "SHA256SUMS.txt"),
    ]:
        output.write(root / source, name)
print(archive)
