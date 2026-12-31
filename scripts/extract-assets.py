"""Unpack a verified dsh-folio download for isolated installation checks.

Callers verify the release origin and both GitHub asset digests separately.
This step only reads the original bytes. It never invokes npm or plugin code.
"""

import argparse
from pathlib import Path
import runpy
import shutil
import sys
import tarfile
import zlib


def extract(folder, destination, version):
    tools = runpy.run_path(str(Path(__file__).with_name("release-assets.py")))
    data = tools["read_assets"](folder, version)
    files = tools["contents"](data, version)
    if destination.resolve().is_relative_to(folder.resolve()):
        raise ValueError("解包目录须在附件目录之外")
    destination.mkdir()
    try:
        for name, content in files.items():
            target = destination / "package" / name
            target.parent.mkdir(parents=True, exist_ok=True)
            with target.open("xb") as stream:
                stream.write(content)
    except BaseException:
        shutil.rmtree(destination)
        raise
    print(f"dsh-folio {version}  {len(files)} 个文件")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="校验 TGZ 与单行摘要，将普通文件解包到新目录的 package/ 下。")
    parser.add_argument("folder", type=Path)
    parser.add_argument("destination", type=Path)
    parser.add_argument("version")
    args = parser.parse_args()
    try:
        extract(args.folder, args.destination, args.version)
    except (OSError, ValueError, KeyError, TypeError, EOFError, RuntimeError,
            zlib.error, tarfile.TarError) as exc:
        sys.exit(f"解包失败，{exc}")
