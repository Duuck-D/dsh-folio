"""Offline worktree rehearsal only. No commit, tag, release or normal index writes."""

import argparse
import os
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile


def rehearse(args):
    tools = runpy.run_path(str(Path(__file__).with_name("release-assets.py")))
    root, git = tools["ROOT"], tools["git"]
    if not args.directory.is_absolute() or args.directory.resolve().is_relative_to(root):
        raise ValueError("演练附件目录须为源码树外的绝对路径")
    objects = git("rev-parse", "--path-format=absolute", "--git-path", "objects").decode().strip()
    with tempfile.TemporaryDirectory(prefix="dsh-folio-rehearsal-") as tmp:
        work = Path(tmp)
        (work / "objects").mkdir()
        # Discard even transient blobs when finished. Never stage user changes.
        os.environ.update(GIT_INDEX_FILE=str(work / "index"),
                          GIT_OBJECT_DIRECTORY=str(work / "objects"),
                          GIT_ALTERNATE_OBJECT_DIRECTORIES=objects)
        # The repository can still be on an unborn branch. Do not create a
        # synthetic commit or touch the working repository's refs or index.
        head = subprocess.run(
            ["git", "rev-parse", "--verify", "--quiet", "HEAD^{commit}"],
            cwd=root, stdout=subprocess.PIPE, text=True,
        )
        if head.returncode not in (0, 1):
            head.check_returncode()
        commit = head.stdout.strip() if head.returncode == 0 else None
        git("read-tree", commit or "--empty")
        git("add", "--all", "--", ".")
        tree = git("write-tree").decode().strip()
        snapshot = work / "snapshot"
        tools["snapshot"](tree, snapshot)
        for name in git("ls-files", "-z").split(b"\0")[:-1]:
            file = Path(name.decode())
            if (root / file).read_bytes() != (snapshot / file).read_bytes():
                raise ValueError(f"临时索引与工作树字节不符 {file}")
        print("仅本地演练，使用工作树快照。", "已有提交。" if commit else "首个提交前使用独立的工作树快照。", flush=True)
        tools["process_assets"](args, tree)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="仅供本地演练，不能用于正式版或草稿校验。")
    parser.add_argument("action", choices=("build", "verify"))
    parser.add_argument("directory", type=Path)
    try:
        rehearse(parser.parse_args())
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        sys.exit(f"本地演练失败，{exc}")
