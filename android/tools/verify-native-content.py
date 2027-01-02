#!/usr/bin/env python3
"""Verify all static native page/text assets from a generated folder or final APK."""
import copy
import hashlib
import io
import json
import pathlib
import re
import sys
import zipfile

EXPECTED_REPO = "https://github.com/fugthmanagement/OlOrh-Stories-Scans/releases/download"
SAFE_ID = re.compile(r"[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*")
SHA = re.compile(r"[a-f0-9]{64}")


def verify_bytes(record, bytes_):
    assert record["bytes"] == len(bytes_) and bytes_, f"Wrong byte size: {record}"
    assert SHA.fullmatch(record["sha256"]), f"Invalid SHA: {record}"
    assert hashlib.sha256(bytes_).hexdigest() == record["sha256"], f"Hash mismatch: {record}"


def image_size(b):
    """Read dimensions from a lossless/lossy/extended WebP header."""
    assert b[:4] == b"RIFF" and b[8:12] == b"WEBP", "Not a WebP page"
    assert int.from_bytes(b[4:8], "little") + 8 == len(b), "Invalid WebP container size"
    pos = 12
    while pos + 8 <= len(b):
        tag = b[pos:pos+4]
        length = int.from_bytes(b[pos+4:pos+8], "little")
        payload = b[pos+8:pos+8+length]
        assert len(payload) == length, "Truncated WebP chunk"
        if tag == b"VP8X":
            assert len(payload) >= 10
            return (int.from_bytes(payload[4:7], "little")+1,
                    int.from_bytes(payload[7:10], "little")+1)
        if tag == b"VP8L":
            assert len(payload) >= 5 and payload[0] == 47
            packed = int.from_bytes(payload[1:5], "little")
            return (1+(packed & 0x3fff), 1+((packed >> 14) & 0x3fff))
        if tag == b"VP8 ":
            assert len(payload) >= 10 and payload[3:6] == b"\x9d\x01\x2a"
            return (int.from_bytes(payload[6:8], "little") & 0x3fff,
                    int.from_bytes(payload[8:10], "little") & 0x3fff)
        pos += 8+length+(length & 1)
    raise AssertionError("Missing WebP dimension header")


def authored_chapters():
    """Use the checked-out story sources, not a previous edition's page total."""
    root = pathlib.Path(__file__).resolve().parents[2]
    mael = json.loads((root / "adaptation-long/manifest.json").read_text())
    cheon = json.loads((root / "cheonmah-story.json").read_text())
    return {
        "maelstory": [(str(c["chapter"]), c["title"], c.get("pageCount", 0)) for c in mael["chapters"]],
        "cheonmah": [(str(i + 1), c["title"], len(c["pages"])) for i, c in enumerate(cheon["chapters"])],
    }


def verify(read, names, release, label):
    catalog = json.loads(read("catalog.json"))
    assert catalog["schemaVersion"] == 1
    revision = catalog["version"]
    assert re.fullmatch(r"[a-f0-9]{40}", revision), "Expected full source revision"
    feed = json.loads((release/"native-catalog.json").read_text())
    expected = copy.deepcopy(catalog)
    seen = {"catalog.json"}
    pages = images = chapters = novels = 0
    assert {s["id"] for s in catalog["stories"]} == {"maelstory", "cheonmah"}
    assert len(catalog["stories"]) == 2
    authored = authored_chapters()
    for story in expected["stories"]:
        assert [(c["id"], c["title"], c["pageCount"]) for c in story["chapters"]] == authored[story["id"]], "Native export differs from authored chapter list"
        ids = set()
        assert story["title"] and story["chapters"]
        for chapter in story["chapters"]:
            chapters += 1
            cid = chapter["id"]
            assert SAFE_ID.fullmatch(cid) and cid not in ids and chapter["title"]
            ids.add(cid)
            assert chapter["bundled"] is True
            chapter["bundled"] = False
            prefix = f"stories/{story['id']}/chapters/{cid}/"
            page_count, image_count = chapter["pageCount"], chapter["imageCount"]
            assert isinstance(page_count, int) and page_count >= 0
            assert isinstance(image_count, int) and image_count >= page_count
            assert len(chapter["pages"]) == image_count
            archive_name = f"chapter-{story['id']}-{cid}.zip"
            archive = chapter["archive"]
            assert archive["url"] == f"{EXPECTED_REPO}/android-preview-{revision[:7]}/{archive_name}"
            raw_zip = (release/archive_name).read_bytes()
            verify_bytes(archive, raw_zip)
            with zipfile.ZipFile(io.BytesIO(raw_zip)) as z:
                entries = [chapter["text"], *chapter["pages"]]
                exact = [v["path"] for v in entries]
                assert len(set(exact)) == len(exact)
                assert len(z.namelist()) == len(exact) and set(z.namelist()) == set(exact), f"Unexpected ZIP files in {archive_name}"
                for record in entries:
                    path = record["path"]
                    assert path.startswith(prefix) and path not in seen
                    seen.add(path)
                    data = read(path)
                    verify_bytes(record, data)
                    assert z.read(path) == data, f"Archive and bundled asset differ: {path}"
                    if record is chapter["text"]:
                        assert path == prefix+"novel.txt"
                        assert data.decode("utf-8").strip(), f"Missing novel body: {path}"
                        novels += 1
                    else:
                        assert SAFE_ID.fullmatch(record["id"])
                        assert path == prefix+"pages/"+record["id"]+".webp"
                        assert image_size(data) == (record["width"], record["height"]), f"Wrong dimensions: {path}"
                        assert 0 < record["width"] <= 1080 and 0 < record["height"] <= 4096
                logical = {}
                for record in chapter["pages"]:
                    page = record["page"]
                    logical.setdefault(page, []).append((record["part"],record["partCount"]))
                assert list(logical) == list(range(1,page_count+1)), "Logical pages missing or out of sequence"
                for fragments in logical.values():
                    assert fragments == [(i+1,len(fragments)) for i in range(len(fragments))], "Incomplete or out-of-order page fragments"
            pages += page_count
            images += image_count
    assert pages == catalog["pageCount"] and images == catalog["imageCount"]
    assert pages == sum(c[2] for cs in authored.values() for c in cs) and pages > 0
    assert images >= pages and chapters == sum(map(len, authored.values())) and novels == chapters
    assert expected == feed, "Remote feed differs from bundled edition"
    assert seen == names, "Unexpected/unindexed files in native asset directory"
    print(f"Native catalog verified: {chapters} chapters, {pages} logical pages, {images} raster images, {novels} novel texts; all archive and {label} hashes exact.")


def main():
    source, release = map(pathlib.Path, sys.argv[1:])
    if source.is_dir():
        verify(lambda rel: (source/rel).read_bytes(),
               {p.relative_to(source).as_posix() for p in source.rglob("*") if p.is_file()}, release, "generated assets")
    else:
        prefix = "assets/native-reader/"
        with zipfile.ZipFile(source) as z:
            names = set(z.namelist())
            assert "classes.dex" in names
            dexes = [z.read(file) for file in names if re.fullmatch(r"classes(?:[0-9]+)?\.dex", file)]
            for cls in ("NativeReaderActivity", "NativeReaderJobService", "MainActivity"):
                descriptor = ("Lcom/olorh/studio/"+cls+";").encode()
                assert any(descriptor in dex for dex in dexes), f"Missing native class in APK: {cls}"
            verify(lambda rel: z.read(prefix+rel),
                   {p[len(prefix):] for p in names if p.startswith(prefix) and not p.endswith("/")}, release, "APK assets")


if __name__ == "__main__":
    main()
