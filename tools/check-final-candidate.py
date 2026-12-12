#!/usr/bin/env python3
"""Bind the candidate to tested source bytes. Run only after required CI jobs pass."""
import argparse
import importlib.util
import json
import re
from pathlib import Path

spec = importlib.util.spec_from_file_location("pack", Path(__file__).with_name("build-release-package.py"))
pack = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pack)
REFERENCE = "47787a7eaf98420b36ca2f687b51f6767fedcaf3"
OLD = b"1.0.0-rc.4"
NEW = b"1.0.0"
VERSION_FILES = {"index.html", "sw.js", "visual-kit.js"}
SCOPES = {"/", "/denki-no-hoshi/"}


def check(root, reference, extracted, candidate, commit, run_id):
    pack.require(re.fullmatch(r"[0-9a-f]{40}", commit), "invalid source commit")
    pack.require(re.fullmatch(r"[0-9]+", run_id), "invalid run ID")
    m = pack.verify(candidate)
    pack.require(m["version"] == NEW.decode() and m["sourceCommit"] == commit,
                 "package is not the exact v1.0.0 workflow commit")
    old = pack.collect(reference)
    now = pack.collect(root)
    site = pack.collect(extracted)
    pack.require(pack.inspect(old)[0] == OLD.decode(), "unexpected reference version")
    pack.require(pack.inspect(now)[0] == NEW.decode(), "unexpected current version")
    pack.require(now == site, "packaged bytes do not match current source")
    changed = []
    for name in sorted(now):
        expected = old[name].replace(OLD, NEW) if name in VERSION_FILES else old[name]
        pack.require(now[name] == expected, "runtime change outside version freeze: " + name)
        if old[name] != now[name]:
            changed.append(name)
    pack.require(set(changed) == VERSION_FILES, "unexpected version change set")
    proof = json.loads((candidate / "package-browser-qa.json").read_text(encoding="utf-8"))
    pack.require(proof["version"] == NEW.decode() and proof["sourceCommit"] == commit and
                 proof["physicalDevice"] is False and proof["liveSite"] is False, "package QA provenance mismatch")
    rows = proof["results"]
    pack.require(len(rows) == 2 and {x["scope"] for x in rows} == SCOPES, "package QA scope coverage")
    for row in rows:
        pack.require(row["files"] == m["fileCount"] and row["precache"] == m["precacheCount"] and
                     all(row[k] is True for k in ("offline", "recordPreserved", "noExternalRequests")),
                     "package QA incomplete: " + row["scope"])
    # The wrapper's successful needs enforce the full model/browser/upgrade/print
    # job, all three engine jobs, and the package job before this step runs.
    evidence = {
        "schemaVersion": 1, "version": NEW.decode(), "sourceCommit": commit,
        "referenceRC4": REFERENCE, "workflowRunId": run_id,
        "status": "automatic-checks-passed-not-deployed",
        "runtimeChangesFromRC4": changed,
        "runtimeFiles": m["fileCount"], "precacheFiles": m["precacheCount"],
        "archive": m["archive"], "packageBrowserScopes": sorted(SCOPES),
        "manualChecksPending": [
            "deployment target and live URL",
            "physical devices and real classroom/printing",
            "science and rights review for new dedicated artwork",
            "publication approval",
        ],
        "deploymentPerformed": False, "salesEnabled": False,
    }
    output = candidate / "final-gate.json"
    pack.require(not output.exists(), "final evidence already exists")
    output.write_text(json.dumps(evidence, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(evidence, ensure_ascii=False))
    return evidence


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    for k in ("root", "reference", "extracted", "candidate"):
        p.add_argument("--" + k, type=Path, required=True)
    p.add_argument("--commit", required=True)
    p.add_argument("--run-id", required=True)
    a = p.parse_args()
    check(a.root, a.reference, a.extracted, a.candidate, a.commit, a.run_id)
