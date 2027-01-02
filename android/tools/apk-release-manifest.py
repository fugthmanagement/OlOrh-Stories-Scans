#!/usr/bin/env python3
"""Create immutable update metadata only from the verified APK and tooling output."""
import hashlib
import json
import pathlib
import re
import sys


def manifest(apk, badging, verified, commit):
    apk = pathlib.Path(apk)
    assert re.fullmatch(r"[0-9a-f]{40}", commit), "Expected exact Git commit SHA"
    title = re.search(
        r"^package: name='([^']+)' versionCode='([0-9]+)' versionName='([^']+)'",
        badging,
        re.MULTILINE,
    )
    assert title, "Missing Android package and version"
    package, version_code, version_name = title.groups()
    assert package == "com.olorh.studio.preview", "Unexpected APK package"
    assert re.fullmatch(r"(?:2\.[0-9]+|3\.0)\.[0-9]+-preview", version_name), "Unexpected preview version"
    assert int(version_code) > 19000, "Non-monotonic version code"
    assert re.search(r"^Verifies\s*$", verified, re.MULTILINE), "APK did not verify"
    assert re.search(r"Number of signers: 1(?:\s|$)", verified), "Expected one APK signer"
    hashes = re.findall(
        r"^(?:Signer #\d+ certificate|V[0-9.]+ Signer(?: #\d+)?: certificate) SHA-256 digest:[ \t]*([0-9a-fA-F]{64})[ \t]*$",
        verified,
        re.MULTILINE,
    )
    hashes = sorted({digest.lower() for digest in hashes})
    assert len(hashes) == 1, "Missing unambiguous signing certificate digest"
    assert apk.name == f"OlOrh-Studio-Preview-{commit[:7]}.apk", "Wrong APK filename"
    size = apk.stat().st_size
    assert 0 < size <= 1024 ** 3, "Invalid APK size"
    digest = hashlib.sha256(apk.read_bytes()).hexdigest()
    return {
        "schema": 1,
        "packageName": package,
        "versionCode": int(version_code),
        "versionName": version_name,
        "commit": commit,
        "tag": f"android-preview-{commit[:7]}",
        "apk": apk.name,
        "apkBytes": size,
        "apkSha256": digest,
        "signingCertificateSha256": hashes[0].lower(),
    }


if __name__ == "__main__":
    apk, badging_file, verified_file, commit, output = sys.argv[1:]
    meta = manifest(apk, pathlib.Path(badging_file).read_text(), pathlib.Path(verified_file).read_text(), commit)
    pathlib.Path(output).write_text(json.dumps(meta, indent=2) + "\n")
    print(f"APK update metadata: {meta['versionName']}, {meta['apkBytes']} bytes, verified signer {meta['signingCertificateSha256']}")
