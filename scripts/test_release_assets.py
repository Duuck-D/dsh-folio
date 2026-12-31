"""Offline CLI regression tests. Run with python3 scripts/test_release_assets.py."""

import hashlib
import io
import json
import os
import runpy
import shutil
import subprocess
import sys
import tarfile
import tempfile
import unittest
from pathlib import Path


class ReleaseAssets(unittest.TestCase):
    @classmethod
    def command(cls, *args, success=True):
        result = subprocess.run(
            args, cwd=cls.repo, env=cls.env, text=True, capture_output=True, timeout=60
        )
        if (result.returncode == 0) != success or "Traceback (" in result.stderr:
            raise AssertionError(
                f"{args}: exit {result.returncode}\n{result.stdout}{result.stderr}"
            )
        return result.stdout.strip()

    @classmethod
    def assets(cls, mode, directory, *, ref="v1.2.3", success=True):
        cls.command(
            sys.executable, "scripts/release-assets.py", mode, "--ref", ref, directory,
            success=success,
        )

    @classmethod
    def commit(cls, message):
        cls.command("git", "add", ".")
        cls.command("git", "commit", "-qm", message)
        return cls.command("git", "rev-parse", "HEAD")

    @classmethod
    def setUpClass(cls):
        temp = tempfile.TemporaryDirectory(prefix="Folio 验收 ")
        cls.addClassCleanup(temp.cleanup)
        root = Path(temp.name)
        cls.repo = root / "repo"
        cls.repo.mkdir()
        cls.env = {
            "PATH": os.environ["PATH"], "HOME": str(root), "TMPDIR": str(root),
            "GIT_CONFIG_NOSYSTEM": "1", "npm_config_offline": "true",
        }
        cls.command("git", "init", "-q")
        cls.command("git", "config", "user.name", "Fixture")
        cls.command("git", "config", "user.email", "fixture@example.invalid")
        for name in (
            "lib/index.js", "lib/client.js", "lib/core.js", "cordis.patch.yml",
            "scripts/dsh.mjs", "tests/integration/runtime.mjs",
            "tests/integration/dsh.mjs", "tests/integration/aurabot.mjs",
            "tests/integration/chat-regression.mjs", "LICENSE", "SECURITY.md",
            "README.md", "CHANGELOG.md", "CONTRIBUTING.md",
            "THIRD_PARTY.md", "THIRD_PARTY_NOTICES.txt", "licenses/UPSTREAM-MIT.txt",
            "licenses/FONT-NOTICES.txt", "licenses/fonts.sha256", "licenses/REGENERATOR-MIT.txt",
        ):
            path = cls.repo / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(b"original")
        for name in ("LICENSE", "licenses/UPSTREAM-MIT.txt"):
            (cls.repo / name).write_bytes(b"MIT License\n")
        (cls.repo / "licenses/fonts.sha256").write_bytes(b"")
        for script in ("release-assets.py", "rehearsal-assets.py", "extract-assets.py"):
            shutil.copy(Path(__file__).with_name(script), cls.repo / "scripts")
        identity = {"name": "dsh-folio", "version": "1.2.3", "license": "MIT"}
        package = {
            **identity, "meta": {"title": "Folio · 画页"}, "files": [
                "README.md", "CHANGELOG.md", "CONTRIBUTING.md",
                "lib", "cordis.patch.yml", "scripts/dsh.mjs", "tests", "licenses",
                "SECURITY.md", "THIRD_PARTY.md", "THIRD_PARTY_NOTICES.txt",
            ],
            "scripts": {"prepack": "exit 1"},  # Packing must ignore lifecycle hooks.
        }
        (cls.repo / "package.json").write_text(json.dumps(package))
        lock = cls.repo / "package-lock.json"
        lock.write_text(json.dumps({**identity, "lockfileVersion": 3, "packages": {"": identity}}))
        cls.sha = cls.commit("release")
        for tag in ("v1.2.3", "v9.9.9"):
            cls.command("git", "tag", "-a", tag, "-m", tag)
        client = cls.repo / "lib/client.js"
        client.write_bytes(b"same version, different commit")
        cls.other = cls.commit("another build")
        (cls.repo / " lib").mkdir()
        moved = client.rename(cls.repo / " lib/client.js")
        cls.misnamed = cls.commit("required client is in the wrong directory")
        moved.rename(client)
        lock.write_text(lock.read_text().replace("1.2.3", "1.2.2", 1))
        cls.commit("stale lock")
        client.write_bytes(b"uncommitted")
        cls.base = root / "original"
        cls.assets("build", cls.base)

    def setUp(self):
        self.out = shutil.copytree(self.base, self.base.parent / self.id())
        self.archive = self.out / "dsh-folio-1.2.3.tgz"
        self.sums = self.out / "SHA256SUMS.txt"

    def test_build_tag_verify_sha_ignores_worktree(self):
        self.assets("verify", self.out, ref=self.sha)
        with tarfile.open(self.archive) as archive:
            self.assertEqual(archive.extractfile("package/lib/client.js").read(), b"original")
        self.assertEqual((self.repo / "lib/client.js").read_bytes(), b"uncommitted")

    def test_rehearsal_only_uses_worktree_and_leaves_index_and_head_intact(self):
        script = (sys.executable, "scripts/rehearsal-assets.py")
        lock = self.repo / "package-lock.json"
        original = lock.read_bytes()
        extra = self.repo / "lib/added.js"
        dest = self.out.parent / "rehearsal"
        head = self.command("git", "rev-parse", "HEAD")
        index = self.command("git", "write-tree")
        try:
            lock.write_bytes(original.replace(b"1.2.2", b"1.2.3"))
            extra.write_bytes(b"new file")
            self.command(*script, "build", dest)
            self.command(*script, "verify", dest)
            with tarfile.open(dest / self.archive.name) as archive:
                self.assertEqual(archive.extractfile("package/lib/client.js").read(), b"uncommitted")
                self.assertEqual(archive.extractfile("package/lib/added.js").read(), b"new file")
            self.assets("verify", dest, ref=self.sha, success=False)
            self.command(*script, "build", dest, success=False)
            self.command(*script, "build", self.repo / "artifacts", success=False)
            extra.write_bytes(b"changed after build")
            self.command(*script, "verify", dest, success=False)
            self.assertEqual(self.command("git", "rev-parse", "HEAD"), head)
            self.assertEqual(self.command("git", "write-tree"), index)
        finally:
            lock.write_bytes(original)
            extra.unlink(missing_ok=True)

    def test_unborn_branch_rehearsal_leaves_git_metadata_untouched(self):
        repo = self.out.parent / "unborn"
        shutil.copytree(self.repo, repo, ignore=shutil.ignore_patterns(".git"))
        lock = repo / "package-lock.json"
        lock.write_text(lock.read_text().replace("1.2.2", "1.2.3"))
        def run(*cmd):
            subprocess.run(cmd, cwd=repo, env=self.env, check=True, timeout=60, capture_output=True)
        run("git", "init", "-q")
        dest = self.out.parent / "first-draft"
        script = "scripts/rehearsal-assets.py"
        run(sys.executable, script, "build", dest)
        run(sys.executable, script, "verify", dest)
        with tarfile.open(dest / self.archive.name) as archive:
            self.assertEqual(archive.extractfile("package/lib/client.js").read(), b"uncommitted")
        again = self.out.parent / "another-build"
        run(sys.executable, script, "build", again)
        self.assertEqual((dest / self.archive.name).read_bytes(), (again / self.archive.name).read_bytes())
        self.assertFalse((repo / ".git/index").exists())
        self.assertFalse(any(p.is_file() for p in (repo / ".git/objects").rglob("*")))
        self.assertFalse(any(p.is_file() for p in (repo / ".git/refs").rglob("*")))

    def test_no_overwrite(self):
        self.assets("build", self.out, success=False)
        self.assets("verify", self.out)
        empty = self.out / "existing"
        empty.mkdir()
        self.assets("build", empty, success=False)
        self.assertEqual(list(empty.iterdir()), [])

    def test_wrong_commit_or_stale_lock(self):
        self.assets("verify", self.out, ref=self.other, success=False)
        self.assets("build", self.out / "new", ref="HEAD", success=False)
        self.assertFalse((self.out / "new").exists())

    def test_tag_must_match_package_version(self):
        for ref in ("v9.9.9", "refs/tags/v9.9.9"):
            self.assets("verify", self.out, ref=ref, success=False)

    def test_leading_space_cannot_supply_a_missing_entry(self):
        self.assets("build", self.out / "new", ref=self.misnamed, success=False)

    def test_local_documents_and_state_are_not_publishable(self):
        check = runpy.run_path(str(self.repo / "scripts/release-assets.py"))["check_names"]
        for name in ("AGENTS.md", "docs/maintenance.md", "docs/release.md", "docs/actions.md",
                     "docs/showcase/old.png", "docs/fix-example.patch", "dsh-folio-state.json",
                     "storages/dsh-folio/data", "profiles/web/account.json", "licenses/folio.sqlite3",
                     "licenses/folio.sqlite3-wal", "licenses/FOLIO.SQLITE3-SHM", "licenses/folio.db-journal",
                     "licenses/folio.sqlite3.bak", "licenses/log.jsonl", "licenses/export.sql"):
            with self.subTest(name=name), self.assertRaises(ValueError):
                check([name])

    def unpack(self, *, success=True, version="1.2.3"):
        destination = self.out.with_name(self.out.name + "-extracted")
        self.command(sys.executable, "-IB", "scripts/extract-assets.py", self.out, destination, version,
                     success=success)
        return destination

    def test_extract_only_checked_originals(self):
        self.assertEqual({p.name for p in self.out.iterdir()}, {self.archive.name, self.sums.name})
        expected = f"{hashlib.sha256(self.archive.read_bytes()).hexdigest()}  {self.archive.name}\n"
        self.assertEqual(self.sums.read_bytes(), expected.encode("ascii"))
        dest = self.unpack()
        self.assertEqual([p.name for p in dest.iterdir()], ["package"])
        with tarfile.open(self.archive) as source:
            for entry in source:
                self.assertEqual((dest / entry.name).read_bytes(), source.extractfile(entry).read())
        self.unpack(success=False)
        self.assertEqual((dest / "package/lib/client.js").read_bytes(), b"original")

    def test_rehashed_metadata_or_license_changes_rejected(self):
        for name, bad in [("package.json", b'{"name":"other"}'), ("LICENSE", b"unknown"),
                          ("licenses/UPSTREAM-MIT.txt", b""), ("licenses/fonts.sha256", b"wrong")]:
            with self.subTest(name=name):
                with tarfile.open(self.base / self.archive.name) as source, tarfile.open(self.archive, "w:gz") as target:
                    for entry in source:
                        content = source.extractfile(entry)
                        if entry.name == "package/" + name:
                            content = io.BytesIO(bad)
                            entry.size = len(bad)
                        target.addfile(entry, content)
                self.reject_rehashed(self.archive)
                self.assertFalse(self.unpack(success=False).exists())

    def test_bad_checksum(self):
        valid = self.sums.read_bytes()
        for invalid in (b"0" * 64 + valid[64:], valid + valid, valid.rstrip(),
                        valid.replace(b"\n", b"\r\n"), valid.replace(b"  ", b" *")):
            self.sums.write_bytes(invalid)
            self.assets("verify", self.out, success=False)
            self.assertFalse(self.unpack(success=False).exists())

    def test_extra_attachment(self):
        for name in ("unexpected.txt", "dsh-folio-Windows-1.2.3.zip", ".hidden"):
            extra = self.out / name
            extra.touch()
            self.assets("verify", self.out, success=False)
            self.assertFalse(self.unpack(success=False).exists())
            extra.unlink()

    def test_symlinked_attachment(self):
        self.archive.unlink()
        self.archive.symlink_to(self.base / self.archive.name)
        self.assets("verify", self.out, success=False)
        self.assertFalse(self.unpack(success=False).exists())

    def reject_rehashed(self, path):
        original = hashlib.sha256((self.base / path.name).read_bytes()).hexdigest()
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        checksums = (self.base / self.sums.name).read_text()
        self.assertIn(original, checksums)
        self.assertNotEqual(original, digest)
        self.sums.write_text(checksums.replace(original, digest))
        self.assets("verify", self.out, success=False)

    def test_rehashed_tgz_cannot_change_content(self):
        tgz = self.out / "dsh-folio-1.2.3.tgz"
        with tarfile.open(self.base / tgz.name) as source, tarfile.open(tgz, "w:gz") as target:
            for entry in source:
                content = source.extractfile(entry)
                if entry.name == "package/lib/client.js":
                    content = io.BytesIO(b"altered!")
                target.addfile(entry, content)
        self.reject_rehashed(tgz)

    def test_rehashed_gzip_header_cannot_change(self):
        data = bytearray(self.archive.read_bytes())
        data[4] ^= 1  # Change gzip MTIME, preserving every uncompressed byte.
        self.archive.write_bytes(data)
        with tarfile.open(self.archive) as archive:
            self.assertEqual(archive.extractfile("package/lib/client.js").read(), b"original")
        self.reject_rehashed(self.archive)

    def test_rehashed_trailing_data_rejected(self):
        data = self.archive.read_bytes()
        for suffix in (b"hidden", data):
            self.archive.write_bytes(data + suffix)
            self.reject_rehashed(self.archive)
            self.assertFalse(self.unpack(success=False).exists())

    def test_dangerous_archive_members_rejected_before_extraction(self):
        for path, kind in (
            ("package/../escape", tarfile.REGTYPE), ("/outside", tarfile.REGTYPE),
            ("package/bad\\name", tarfile.REGTYPE), ("package/CON.txt", tarfile.REGTYPE),
            ("package/lib/client.js", tarfile.REGTYPE), ("package/lib/CLIENT.js", tarfile.REGTYPE),
            ("package/more", tarfile.SYMTYPE), ("package/more", tarfile.LNKTYPE),
            ("package/licenses/folio.sqlite3-wal", tarfile.REGTYPE),
            ("package/licenses/folio.sqlite3", tarfile.REGTYPE),
            ("package/injected.js", tarfile.REGTYPE), ("package/more", tarfile.FIFOTYPE), ("package/AGENTS.md", tarfile.REGTYPE),
        ):
            with self.subTest(path=path, kind=kind):
                with tarfile.open(self.base / self.archive.name) as source, tarfile.open(self.archive, "w:gz") as target:
                    for entry in source:
                        target.addfile(entry, source.extractfile(entry))
                    item = tarfile.TarInfo(path)
                    item.type = kind
                    if kind in (tarfile.LNKTYPE, tarfile.SYMTYPE):
                        item.linkname = "../../escape"
                    target.addfile(item)
                self.reject_rehashed(self.archive)
                self.assertFalse(self.unpack(success=False).exists())


if __name__ == "__main__":
    unittest.main()
