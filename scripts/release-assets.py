"""Build or check Folio's cross-platform TGZ and checksum from a committed Git snapshot."""

import argparse
import base64
import hashlib
from fnmatch import fnmatchcase
import io
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
import unicodedata
import zlib


ROOT = Path(__file__).resolve().parents[1]
VERSION = r"(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)"
REQUIRED = {
    "package.json", "cordis.patch.yml", "lib/index.js", "lib/client.js", "lib/core.js",
    "scripts/dsh.mjs", "tests/integration/runtime.mjs", "tests/integration/dsh.mjs",
    "tests/integration/aurabot.mjs", "tests/integration/chat-regression.mjs",
    "README.md", "CHANGELOG.md", "CONTRIBUTING.md", "LICENSE", "SECURITY.md", "THIRD_PARTY.md", "THIRD_PARTY_NOTICES.txt",
    "licenses/UPSTREAM-MIT.txt", "licenses/FONT-NOTICES.txt", "licenses/fonts.sha256",
    "licenses/REGENERATOR-MIT.txt",
}
# Bound both the original attachment and its inflated TAR, even for a forged manifest.
MAX_BYTES = 128 * 1024 * 1024


def require(ok, message):
    if not ok:
        raise ValueError(message)


def git(*args, data=None):
    env = {**os.environ, "GIT_NO_LAZY_FETCH": "1", "GIT_NO_REPLACE_OBJECTS": "1"}
    return subprocess.check_output(
        ["git", *args], cwd=ROOT, input=data, env=env
    )


def snapshot(commit, root):
    # Read raw blobs, bypassing the checkout's permissions, filters and uncommitted files.
    entries = []
    for row in git("ls-tree", "-rz", commit).split(b"\0")[:-1]:
        header, path = row.split(b"\t", 1)
        mode, kind, oid = header.split()
        name = path.decode()
        require(kind == b"blob" and mode in (b"100644", b"100755"), f"拒绝链接或特殊文件 {name}")
        require("\\" not in name and ":" not in name and not set(name.split("/")) & {"", ".", ".."},
                f"无效路径 {name}")
        entries.append((mode, oid, name))
    objects = b"".join(oid + b"\n" for _, oid, _ in entries)
    blobs = io.BytesIO(git("cat-file", "--batch", data=objects))
    for mode, oid, name in entries:
        actual, kind, size = blobs.readline().split()
        require(actual == oid and kind == b"blob", f"无法读取 {name}")
        file = root / name
        file.parent.mkdir(parents=True, exist_ok=True)
        with file.open("xb") as dest:
            dest.write(blobs.read(int(size)))
        file.chmod(int(mode, 8) & 0o755)
        require(blobs.read(1) == b"\n", f"Git 文件不完整 {name}")


def check_names(names):
    seen = set()
    for name in names:
        key = unicodedata.normalize("NFC", name).casefold()
        require(key not in seen, f"Windows 文件名冲突 {name}")
        seen.add(key)
        require(key not in {"docs/actions.md", "docs/release.md", "docs/maintenance.md", "docs/migration.md"}
                and not key.startswith(("docs/showcase/", "docs/fix-")), f"非发行文档 {name}")
        require(not key.startswith("scripts/") or key in {"scripts/dsh.mjs", "scripts/notices.mjs"},
                f"非发行脚本 {name}")
        for part in key.split("/"):
            require(
                part and not part.startswith((".", " ")) and part == part.rstrip(". ")
                and part not in {"src", "dist", "node_modules", "dsh-folio-state.json", "agents.md",
                                 "storages", "storage", "profiles", "backups", "vault"}
                and not re.search(r"\.(?:sqlite[0-9]*|db[0-9]*)(?:[.-].*)?$", part)
                and not part.endswith((".pem", ".key", ".p12", ".pfx", ".har", ".log", ".tgz", ".zip",
                                       ".sql", ".jsonl", ".ndjson", ".bak", ".tmp", ".tar", ".gz"))
                and not re.search(r'[<>:"\\|?*\x00-\x1f]', part)
                and not re.match(r"^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])(\.|$)", part),
                f"不允许打包的路径 {name}",
            )


def pack(root, folder, verify, tag_version):
    package = json.loads((root / "package.json").read_bytes())
    lock = json.loads((root / "package-lock.json").read_bytes())
    version = package["version"]
    require(re.fullmatch(VERSION, version), "需要正式版本号 X.Y.Z")
    if tag_version:
        require(version == tag_version, f"标签 v{tag_version} 与包版本 {version} 不符")
    identities = (package, lock, lock["packages"][""])
    require(all(p["name"] == "dsh-folio" and p["version"] == version for p in identities),
            "包名或锁文件版本不一致")
    require(package["license"] == lock["packages"][""]["license"] == "MIT", "项目与锁文件须标明 MIT")
    names = layout(version)
    options = ["--dry-run"] if verify else ["--pack-destination", str(folder)]
    result = subprocess.check_output(
        ["npm.cmd" if os.name == "nt" else "npm", "pack", "--offline", "--ignore-scripts", "--no-update-notifier",
         "--cache", str(root.parent / "cache"), "--json", *options], cwd=root
    )
    info, = json.loads(result)
    require(info["name"] == package["name"] and info["filename"] == names[0]
            and info["version"] == version, "npm 输出版本不一致")
    files = {item["path"]: item["size"] for item in info["files"]}
    require(len(files) == len(info["files"]) == info["entryCount"] and REQUIRED <= files.keys(),
            "npm 清单重复或缺少运行文件")
    check_names(files)
    return version, names, files, info


def layout(version):
    require(re.fullmatch(VERSION, version), "需要正式版本号 X.Y.Z")
    return f"dsh-folio-{version}.tgz", "SHA256SUMS.txt"


def read_assets(folder, version):
    names = layout(version)
    require(folder.is_dir() and not folder.is_symlink() and {p.name for p in folder.iterdir()} == set(names),
            "附件目录只能包含正式 TGZ 和 SHA256SUMS.txt")
    tgz, sums = (folder / name for name in names)
    require(all(p.is_file() and not p.is_symlink() for p in (tgz, sums)), "附件必须为普通文件")
    require(0 < tgz.stat().st_size <= MAX_BYTES, "TGZ 大小异常")
    data = tgz.read_bytes()
    expected = f"{hashlib.sha256(data).hexdigest()}  {tgz.name}\n".encode("ascii")
    require(sums.stat().st_size == len(expected) and sums.read_bytes() == expected,
            "校验文件内容或格式不符")
    return data


def check_package(files, version):
    require(REQUIRED <= files.keys(), "TGZ 缺少运行文件")
    package = json.loads(files["package.json"])
    require(package["name"] == "dsh-folio" and package["version"] == version
            and package["meta"]["title"] == "Folio · 画页", "TGZ 包身份不符")
    require(package["license"] == "MIT" and files["LICENSE"].startswith(b"MIT License\n")
            and files["licenses/UPSTREAM-MIT.txt"].startswith(b"MIT License\n"), "TGZ 许可声明不符")
    # Folio declares literal paths, directories and basename globs. Keep
    # unexpected files out even on a sparse checkout without npm.
    declared = {"package.json", "LICENSE", "README.md"}
    for pattern in package["files"]:
        parent, _, basename = pattern.rpartition("/")
        matches = {name for name in files if name.startswith(pattern + "/")
                   or (name.rpartition("/")[0] == parent and fnmatchcase(name.rpartition("/")[2], basename))}
        require(matches, f"TGZ 缺少声明文件 {pattern}")
        declared.update(matches)
    require(declared == files.keys(), "TGZ 含未声明文件")
    fonts = {name for name in files if name.endswith(".woff2")}
    expected = sorted(f"{hashlib.sha256(files[name]).hexdigest()}  {name}" for name in fonts)
    require(sorted(files["licenses/fonts.sha256"].decode("ascii").splitlines()) == expected,
            "TGZ 字体或摘要与许可清单不符")


def contents(data, version):
    # Only accept one complete gzip member and an ordinary npm TAR. Never use
    # extractall(), follow links or honor permissions supplied by an archive.
    decoder = zlib.decompressobj(wbits=31)
    raw = decoder.decompress(data, MAX_BYTES + 1)
    require(len(raw) <= MAX_BYTES and decoder.eof and not decoder.unused_data, "TGZ 压缩流异常")
    files = {}
    with tarfile.open(fileobj=io.BytesIO(raw), mode="r:") as archive:
        for item in archive:
            name = item.name.removeprefix("package/")
            require(item.type == tarfile.REGTYPE and not item.issparse() and not item.linkname
                    and item.offset_data == item.offset + 512 and item.mode in (0o644, 0o755)
                    and item.name == "package/" + name and name not in files
                    and len(files) < 4096 and 0 <= item.size <= len(raw) - item.offset_data,
                    f"TGZ 条目异常 {item.name}")
            files[name] = archive.extractfile(item).read()
        tail = raw[archive.offset:]
        require(len(tail) >= 1024 and len(tail) % 512 == 0 and not any(tail), "TGZ 结尾异常")
    check_names(files)
    check_package(files, version)
    return files


def inspect_tar(data, root, version, files, info):
    # npm's offline dry run computes the integrity of the entire canonical TGZ.
    # This also binds headers, permissions, ordering and the compressed stream.
    integrity = "sha512-" + base64.b64encode(hashlib.sha512(data).digest()).decode("ascii")
    require(len(data) == info["size"] and integrity == info["integrity"], "TGZ 整包字节与源码不符")
    entries = contents(data, version)
    require(entries.keys() == files.keys(), "TGZ 文件与 npm 清单不符")
    for name, size in files.items():
        require(len(entries[name]) == size and entries[name] == (root / name).read_bytes(),
                f"TGZ 与提交不符 {name}")


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def run(args):
    tag = re.fullmatch(rf"(?:refs/tags/)?v({VERSION})", args.ref)
    ref = f"refs/tags/v{tag[1]}" if tag else args.ref
    commit = git("rev-parse", "--verify", "--end-of-options", ref + "^{commit}").decode().strip()
    process_assets(args, commit, tag and tag[1])


def process_assets(args, tree, tag_version=None):
    build = args.action == "build"
    folder = args.directory
    if build:
        require(not os.path.lexists(folder), f"拒绝覆盖现有目录或文件 {folder}")
    with tempfile.TemporaryDirectory(prefix="dsh-folio-release-") as temp:
        root = Path(temp) / "dsh-folio"
        root.mkdir()
        snapshot(tree, root)
        if build:
            folder = Path(temp) / "assets"
            folder.mkdir()
        version, names, files, info = pack(root, folder, not build, tag_version)
        tgz, sums = (folder / name for name in names)
        if build:
            sums.write_bytes(f"{digest(tgz)}  {tgz.name}\n".encode("ascii"))
        data = read_assets(folder, version)
        inspect_tar(data, root, version, files, info)
        if build:
            shutil.copytree(folder, args.directory)
        print(f"Folio v{version}  {tree}  {len(files)} 个文件")
        for path in (tgz, sums):
            print(f"{digest(path)}  {path.name}  {path.stat().st_size} 字节")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="从指定 Git 提交离线制作或验证 Folio 正式包，不发布。")
    parser.add_argument("action", choices=("build", "verify"))
    parser.add_argument("--ref", required=True, help="已核验的源码提交或标签")
    parser.add_argument("directory", type=Path, help="build 使用全新目录，verify 使用已有的附件目录")
    try:
        run(parser.parse_args())
    except (OSError, ValueError, KeyError, TypeError, EOFError, RuntimeError, zlib.error,
            tarfile.TarError, subprocess.CalledProcessError) as exc:
        sys.exit(f"正式包检查失败，{exc}")
