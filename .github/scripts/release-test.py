"""Exercise dsh-folio release checks offline. No token, network or git writes."""

import contextlib
import hashlib
import json
import os
from pathlib import Path
import runpy
import tempfile
import unittest
from unittest.mock import patch

tools = runpy.run_path(str(Path(__file__).with_name("release-tools.py")))
globals_ = tools["main"].__globals__
SHA = "ac" * 20
VER = "1.0.0"
TAG = "v" + VER


class ReleaseTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.work = Path(temporary.name)
        self.enterContext(patch.dict(os.environ, {
            "GITHUB_EVENT_NAME": "workflow_dispatch", "GITHUB_REF": "refs/heads/main",
            "DEFAULT_BRANCH": "main", "GITHUB_SHA": SHA, "TARGET_SHA": SHA,
            "GITHUB_RUN_ID": "315", "GITHUB_RUN_ATTEMPT": "2", "RELEASE_TAG": TAG,
            "GITHUB_STEP_SUMMARY": str(self.work / "summary"), "RELEASE_NOTES": "说明",
        }, clear=True))
        self.enterContext(patch.dict(globals_, api=self.fake_api))
        self.tag_exists = False
        self.skip = False
        self.fail = False
        self.corrupt = False
        self.windows_missing = False
        os.environ["GITHUB_REPOSITORY"] = "Duuck-D/dsh-folio"
        self.folder = self.work / "assets"
        self.folder.mkdir()
        self.files = tools["layout"](VER)
        packages, sums = self.files
        self.assertEqual(packages, ["dsh-folio-1.0.0.tgz"])
        self.assertEqual(sums, "SHA256SUMS.txt")
        lines = []
        for name in packages:
            data = (name + "\n").encode()
            (self.folder / name).write_bytes(data)
            lines.append(hashlib.sha256(data).hexdigest() + "  " + name + "\n")
        (self.folder / sums).write_bytes("".join(lines).encode())
        self.build = tools["manifest"](self.folder, *self.files)
        os.environ["BUILD_MANIFEST"] = json.dumps(self.build)
        self.release = None
        self.uploads = {}

    def fake_api(self, endpoint, *, pages=False, body=None, upload=None, destination=None):
        if endpoint == "git/ref/heads/main":
            return {"object": {"sha": SHA}}
        if endpoint.startswith("actions/workflows/"):
            self.assertIn("head_sha=" + SHA, endpoint)
            return {"workflow_runs": [{"id": 2 if "windows.yml" in endpoint else 1, "event": "push",
                    "head_branch": "main", "head_sha": SHA, "status": "completed",
                    "conclusion": "failure" if self.fail else "success"}]}
        if endpoint.startswith("actions/runs/"):
            names = ["Windows AMD64", "Windows ARM64"] if "/2/" in endpoint else ["Source checks"]
            if self.windows_missing and "/2/" in endpoint:
                names.pop()
            return {"jobs": [{"name": name, "conclusion": "success",
                              "steps": [{"conclusion": "skipped" if self.skip else "success"}]}
                             for name in names]}
        if endpoint == "git/matching-refs/tags/" + TAG:
            return [{"ref": "refs/tags/" + TAG}] if self.tag_exists else []
        if endpoint == "releases?per_page=100":
            self.assertTrue(pages)
            return [self.release] if self.release else []
        if endpoint == "releases":
            self.assertIsNone(self.release)
            self.assertIs(body["draft"], True)
            self.assertEqual(body["target_commitish"], SHA)
            self.release = {**body, "id": 101, "assets": []}
        elif endpoint.startswith("releases/101/assets?name="):
            self.assertEqual(endpoint.split("=")[1], upload.name)
            index = len(self.uploads) + 1
            self.uploads[index] = upload.read_bytes()
            asset = {"id": index, "name": upload.name, "state": "uploaded", **self.build[upload.name]}
            self.release["assets"].append(asset)
            return asset
        elif endpoint.startswith("releases/assets/"):
            data = self.uploads[int(endpoint.rsplit("/", 1)[1])]
            destination.write_bytes(data[:-1] + b"!" if self.corrupt else data)
            return
        else:
            self.assertIn(endpoint, ["releases/101", "releases/tags/" + TAG])
        return self.release

    def draft(self):
        with contextlib.redirect_stdout(None):
            tools["draft"](self.folder, SHA, TAG, self.files)

    def publish_fixture(self):
        self.release.update(draft=False, published_at="2026-01-01T00:00:00Z")

    def download(self):
        tools["published"](self.work / "download", SHA, TAG, self.files)

    def test_originals_and_no_overwrite(self):
        self.draft()
        self.assertIn(f"<!-- release-draft:315:2:{SHA} -->", self.release["body"])
        with self.assertRaisesRegex(ValueError, "already exists"):
            self.draft()
        with self.assertRaisesRegex(ValueError, "identity"):
            self.download()
        self.publish_fixture()
        self.download()
        self.assertEqual(len(self.uploads), 2)

    def test_unpublished_release(self):
        self.draft()
        self.release["draft"] = False
        with self.assertRaisesRegex(ValueError, "not published"):
            self.download()

    def test_remote_asset_set_must_match(self):
        self.draft()
        self.publish_fixture()
        originals = self.release["assets"].copy()
        for changed in (originals[:1], originals + [{"name": "dsh-folio-Windows-1.0.0.zip"}],
                        originals + originals[:1], [originals[1], originals[1]]):
            with self.subTest(assets=changed):
                self.release["assets"] = changed
                with self.assertRaisesRegex(ValueError, "Wrong remote asset set"):
                    self.download()
                (self.work / "download").rmdir()

    def test_strict_checksum_line(self):
        sums = self.folder / self.files[1]
        valid = sums.read_bytes()
        for invalid in (valid + valid, valid + b"\n", valid.rstrip(), valid.replace(b"  ", b" *"),
                        valid.replace(b"\n", b"\r\n"), valid.upper()):
            sums.write_bytes(invalid)
            with self.assertRaisesRegex(ValueError, "Checksum mismatch"):
                self.draft()
        self.assertIsNone(self.release)

    def test_wrong_release_repository(self):
        os.environ["GITHUB_REPOSITORY"] = "other/dsh-folio"
        with self.assertRaisesRegex(ValueError, "Unexpected release repository"):
            tools["main"]("preflight")

    def test_preflight_refuses_unverified_commit(self):
        for flag in ("tag_exists", "skip", "fail", "windows_missing"):
            with self.subTest(flag=flag):
                setattr(self, flag, True)
                with self.assertRaises(ValueError):
                    self.draft()
                setattr(self, flag, False)
        os.environ["TARGET_SHA"] = "deadbeef"
        with self.assertRaisesRegex(ValueError, "Wrong ref"):
            self.draft()
        self.assertIsNone(self.release)

    def test_bad_local_assets_never_create_draft(self):
        for name in (".hidden", "extra.tgz", "dsh-folio-Windows-1.0.0.zip"):
            path = self.folder / name
            path.write_text("x")
            with self.assertRaisesRegex(ValueError, "unexpected release files"):
                self.draft()
            path.unlink()
        (self.folder / self.files[1]).write_text("wrong")
        with self.assertRaisesRegex(ValueError, "Checksum"):
            self.draft()
        self.assertIsNone(self.release)

    def test_manifest_mismatch_prevents_upload(self):
        os.environ["BUILD_MANIFEST"] = "{}"
        with self.assertRaisesRegex(ValueError, "transit"):
            self.draft()
        self.assertIsNone(self.release)

    def test_reproduced_bytes_must_match_even_with_a_valid_new_checksum(self):
        name = self.files[0][0]
        data = b"one different package"
        (self.folder / name).write_bytes(data)
        (self.folder / self.files[1]).write_text(
            hashlib.sha256(data).hexdigest() + "  " + name + "\n", encoding="ascii", newline="\n")
        with self.assertRaisesRegex(ValueError, "transit"):
            self.draft()
        self.assertIsNone(self.release)
        self.assertEqual(self.uploads, {})

    def test_draft_workflow_exchanges_only_metadata(self):
        path = Path(__file__).resolve().parents[1] / "workflows" / "release-draft.yml"
        workflow = path.read_text(encoding="utf-8")
        build, draft = workflow.split("\n  draft:\n")
        self.assertNotIn("contents: write", build)
        self.assertNotIn("actions: write", workflow)
        self.assertNotRegex(workflow, r"actions/(?:upload|download)-artifact@")
        self.assertIn("manifest: ${{ steps.inspect.outputs.manifest }}", build)
        self.assertIn("BUILD_MANIFEST: ${{ needs.build.outputs.manifest }}", draft)
        self.assertEqual(draft.count("GH_TOKEN:"), 1)
        self.assertNotRegex(draft, r"npm (?:install|ci|run|exec)\b")
        for action in ("build", "verify"):
            invocation = f'scripts/release-assets.py {action} --ref "$TARGET_SHA"'
            self.assertLess(draft.index(invocation), draft.index("GH_TOKEN:"))

    def test_detect_corrupt_downloads(self):
        self.corrupt = True
        with self.assertRaisesRegex(ValueError, "Checksum mismatch"):
            self.draft()
        self.assertIs(self.release["draft"], True)
        self.publish_fixture()
        with self.assertRaisesRegex(ValueError, "Checksum mismatch"):
            self.download()

    def test_mismatched_remote_digest(self):
        self.draft()
        self.publish_fixture()
        self.release["assets"][0]["digest"] = "sha256:" + "f" * 64
        with self.assertRaisesRegex(ValueError, "changed"):
            self.download()

    def test_validate_event_and_release_origin(self):
        self.draft()
        self.publish_fixture()
        os.environ.update(GITHUB_EVENT_NAME="release", RELEASE_ID="105")
        with self.assertRaisesRegex(ValueError, "event"):
            self.download()
        os.environ["RELEASE_ID"] = "101"
        self.release["target_commitish"] = "main"
        with self.assertRaisesRegex(ValueError, "identity"):
            self.download()

    def test_accept_only_stable_versions(self):
        for version in ("v1.0.0", "2.1", "2.1.0-rc.1", "../x", "1.0.01"):
            with self.assertRaises(ValueError):
                tools["layout"](version)


if __name__ == "__main__":
    unittest.main(verbosity=2)
