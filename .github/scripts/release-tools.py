"""Validate dsh-folio release assets and create verified drafts. No publish, edit or delete command."""

import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
from urllib.parse import urlencode

env = os.environ
VERSION = r"(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def layout(version):
    require(re.fullmatch(VERSION, version, re.ASCII), "Expected X.Y.Z")
    return [f"dsh-folio-{version}.tgz"], "SHA256SUMS.txt"


def manifest(folder, packages, sums):
    names = [*packages, sums]
    require(folder.is_dir() and not folder.is_symlink(), "Unsafe release directory")
    require(sorted(p.name for p in folder.iterdir()) == sorted(names), "Missing or unexpected release files")
    result = {}
    for name in names:
        path = folder / name
        require(not path.is_symlink() and path.is_file() and path.stat().st_size > 0, f"Invalid asset: {name}")
        with path.open("rb") as stream:
            digest = hashlib.file_digest(stream, "sha256").hexdigest()
        result[name] = {"size": path.stat().st_size, "digest": "sha256:" + digest}
    checksums = "".join(result[name]["digest"][7:] + "  " + name + "\n" for name in packages)
    require((folder / sums).read_bytes() == checksums.encode("ascii"), "Checksum mismatch")
    return result


def api(endpoint, *, pages=False, body=None, upload=None, destination=None):
    prefix = "https://uploads.github.com/" if upload else ""
    url = prefix + f"repos/{env['GITHUB_REPOSITORY']}/{endpoint}"
    args = ["gh", "api", url]
    if pages:
        args += ["--paginate", "--slurp"]
    if body is not None:
        args += ["-X", "POST", "-H", "Content-Type: application/json", "--input", "-"]
    if upload:
        args += ["-X", "POST", "-H", "Content-Type: application/octet-stream", "--input", str(upload)]
    if destination:
        args += ["-H", "Accept: application/octet-stream"]
        with destination.open("xb") as stream:
            subprocess.run(args, stdout=stream, check=True)
        return
    data = subprocess.check_output(args, input=json.dumps(body).encode() if body is not None else None)
    value = json.loads(data)
    return [item for page in value for item in page] if pages else value


def check_ci(branch, sha):
    workflows = {"ci.yml": {"Source checks"}, "windows.yml": {"Windows AMD64", "Windows ARM64"}}
    query = urlencode(dict(branch=branch, event="push", head_sha=sha, per_page=1))
    for workflow, expected in workflows.items():
        runs = api(f"actions/workflows/{workflow}/runs?{query}")["workflow_runs"]
        require(len(runs) == 1, f"No push CI result for {workflow} at {sha}")
        run = runs[0]
        require(run["head_sha"] == sha and run["head_branch"] == branch and run["event"] == "push"
                and run["status"] == "completed" and run["conclusion"] == "success",
                f"Latest {workflow} is not successful for this commit")
        jobs = api(f"actions/runs/{run['id']}/jobs?per_page=100&filter=latest")["jobs"]
        require({job["name"] for job in jobs} == expected and len(jobs) == len(expected),
                f"Incomplete job set for {workflow}")
        for job in jobs:
            require(job["conclusion"] == "success" and job["steps"]
                    and all(step["conclusion"] == "success" for step in job["steps"]),
                    f"Failed or skipped checks in {job['name']}")
        print(f"{workflow}: {run['id']} verified")


def preflight(sha, tag):
    branch = env["DEFAULT_BRANCH"]
    require(env["GITHUB_EVENT_NAME"] == "workflow_dispatch" and env["GITHUB_REF"] == "refs/heads/" + branch
            and env["GITHUB_SHA"] == sha == env["TARGET_SHA"], "Wrong ref or commit")
    require(api(f"git/ref/heads/{branch}")["object"]["sha"] == sha, "Default branch advanced")
    check_ci(branch, sha)
    refs = api(f"git/matching-refs/tags/{tag}")
    require(not any(ref["ref"] == "refs/tags/" + tag for ref in refs), "Tag already exists")
    releases = api("releases?per_page=100", pages=True)
    require(not any(item["tag_name"] == tag for item in releases), "Release or draft already exists")


def verify_release(release, release_id, tag, sha, draft):
    require(release["id"] == release_id and release["draft"] is draft and release["prerelease"] is False
            and release["tag_name"] == release["name"] == tag and release["target_commitish"] == sha,
            "Release identity or status changed")


def validate_asset(asset, expected):
    require(type(asset["id"]) is int and asset["id"] > 0 and asset["state"] == "uploaded"
            and asset["size"] == expected["size"] and asset["digest"] == expected["digest"],
            f"Asset {asset['name']} is incomplete or has changed")


def downloads(folder, release, files, original=None):
    """Download by ID. Untrusted asset names never become file paths."""
    packages, sums = files
    assets = release["assets"]
    names = [*packages, sums]
    require(sorted(asset["name"] for asset in assets) == sorted(names), "Wrong remote asset set")
    ids = {}
    for asset in assets:
        name = asset["name"]
        validate_asset(asset, original[name] if original else asset)
        asset_id = asset["id"]
        require(asset_id not in ids.values(), "Duplicate attachment ID")
        ids[name] = asset_id
        api(f"releases/assets/{asset_id}", destination=folder / name)
    local = manifest(folder, *files)
    for asset in assets:
        validate_asset(asset, local[asset["name"]])
    return ids, local


def notes(sha, local):
    run, attempt = env["GITHUB_RUN_ID"], env["GITHUB_RUN_ATTEMPT"]
    url = f"https://github.com/{env['GITHUB_REPOSITORY']}/actions/runs/{run}/attempts/{attempt}"
    description = env.get("RELEASE_NOTES", "").strip()
    require("<!-- release-draft:" not in description, "Reserved draft marker in notes")
    files = "\n".join(f"{item['digest'][7:]}  {name}" for name, item in local.items())
    return (f"{description}\n\n[构建记录]({url}) · 提交 `{sha}`\n\n"
            f"<!-- release-draft:{run}:{attempt}:{sha} -->\n\n### SHA-256\n\n```text\n{files}\n```").strip()


def draft(folder, sha, tag, files):
    local = manifest(folder, *files)
    require(local == json.loads(env["BUILD_MANIFEST"]), "Build artifacts changed in transit")
    preflight(sha, tag)
    body = notes(sha, local)
    release = api("releases", body={"tag_name": tag, "name": tag, "target_commitish": sha,
                                   "draft": True, "prerelease": False, "body": body})
    release_id = release["id"]
    verify_release(release, release_id, tag, sha, True)
    require(not release["assets"], "New draft already has attachments")
    print(f"Draft {release_id} created. Verify the uploaded assets before publishing.", flush=True)
    uploaded = {}
    for name, item in local.items():
        result = api(f"releases/{release_id}/assets?name={name}", upload=folder / name)
        require(result["name"] == name, "Mismatch in uploaded filename")
        validate_asset(result, item)
        uploaded[name] = result["id"]
    release = api(f"releases/{release_id}")
    verify_release(release, release_id, tag, sha, True)
    require(release["body"].replace("\r\n", "\n") == body.replace("\r\n", "\n"), "Draft body changed")
    with tempfile.TemporaryDirectory() as root:
        ids, downloaded = downloads(Path(root), release, files, local)
    require(ids == uploaded and downloaded == local, "Draft originals differ from the build")
    summary(release_id, sha, ids, local)


def summary(release_id, sha, ids, local):
    with open(env["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as stream:
        print(f"## Release {release_id} · {sha}\n", file=stream)
        print("| File | ID | Bytes | SHA-256 |\n|---|---|---|---|", file=stream)
        for name, item in local.items():
            print(f"| {name} | {ids[name]} | {item['size']} | {item['digest'][7:]} |", file=stream)


def published(folder, sha, tag, files):
    require(tag == env["RELEASE_TAG"], "Wrong published version")
    release = api(f"releases/tags/{tag}")
    release_id = release["id"]
    if env["GITHUB_EVENT_NAME"] == "release":
        require(str(release_id) == env["RELEASE_ID"] and env["GITHUB_SHA"] == sha, "Wrong release event")
    verify_release(release, release_id, tag, sha, False)
    require(release.get("published_at"), "Release is not published")
    folder.mkdir()
    ids, local = downloads(folder, release, files)
    require(re.search(r"<!-- release-draft:\d+:\d+:" + sha + r" -->", release["body"]), "Missing build ID")
    for name, item in local.items():
        require(f"{item['digest'][7:]}  {name}" in release["body"], "Published digest differs from draft notes")
    summary(release_id, sha, ids, local)


def main(mode, destination=None):
    package = json.loads(Path("package.json").read_text("utf-8"))
    version = package["version"]
    files = layout(version)
    require(package["name"] == "dsh-folio", "Wrong package")
    if mode != "inspect":
        require(env["GITHUB_REPOSITORY"] == "Duuck-D/dsh-folio", "Unexpected release repository")
    sha = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
    tag = "v" + version
    if mode == "download":
        return published(Path(destination), sha, tag, files)
    require(env["VERSION"] == version, "Input version does not match the checkout")
    if mode == "preflight":
        return preflight(sha, tag)
    if mode == "inspect":
        local = manifest(Path(destination), *files)
        with open(env["GITHUB_OUTPUT"], "a", encoding="utf-8") as stream:
            print("manifest=" + json.dumps(local, separators=(",", ":")), file=stream)
        return
    require(mode == "draft", "Unknown operation")
    draft(Path(destination), sha, tag, files)


if __name__ == "__main__":
    main(*sys.argv[1:])
