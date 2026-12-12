#!/usr/bin/env python3
import copy
import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

root = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("pack", root / "tools/build-release-package.py")
pack = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pack)


class ReleasePackageTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.files = pack.collect(root)

    def change(self, path, a, b):
        files = dict(self.files)
        old = files[path]
        self.assertIn(a, old)
        files[path] = old.replace(a, b, 1)
        return files

    def test_policy(self):
        version, urls = pack.inspect(self.files)
        self.assertEqual(version, "1.0.0-rc.4")
        self.assertEqual(len(self.files), 26)
        self.assertEqual(len(urls), 25)
        for extra in ("docs/draft.md", "tests.cjs", "paid.pdf", "assets/book/unreviewed.webp", "learner.json"):
            with self.assertRaises(ValueError):
                pack.inspect({**self.files, extra: b"not for release"})
        files = dict(self.files)
        del files["app.js"]
        with self.assertRaises(ValueError):
            pack.inspect(files)
        for path, a, b in [
            ("index.html", b'./app.js?v=1.0.0-rc.4', b'https://example.invalid/app.js'),
            ("index.html", b'./app.js?v=1.0.0-rc.4', b'./app.js?v=0.6.1'),
            ("sw.js", b' "./app.js?v=1.0.0-rc.4",', b''),
            ("sw.js", b'const reviewedBookAssetFiles=[];', b'const reviewedBookAssetFiles=["./draft.webp"];'),
            ("visual-kit.js", b'const reviewedBookAssets=[];', b'const reviewedBookAssets=[{}];'),
            ("manifest.webmanifest", b'"scope": "./"', b'"scope": "/"'),
        ]:
            with self.subTest(path=path, source=a), self.assertRaises(ValueError):
                pack.inspect(self.change(path, a, b))
        files = dict(self.files)
        files["assets/icon-192.png"] = files["assets/icon-512.png"]
        with self.assertRaises(ValueError):
            pack.inspect(files)

    def test_determinism_and_integrity(self):
        with tempfile.TemporaryDirectory() as temp:
            out = Path(temp)
            a, b = out / "a", out / "b"
            commit = "a" * 40
            m = pack.build(root, a, commit)
            n = pack.build(root, b, commit)
            self.assertEqual(m, n)
            self.assertEqual((a / m["archive"]["name"]).read_bytes(), (b / n["archive"]["name"]).read_bytes())
            self.assertEqual(pack.verify(a, out / "site"), m)
            self.assertEqual(pack.collect(out / "site"), self.files)
            with self.assertRaises(ValueError):
                pack.verify(a, out / "site")
            with self.assertRaises(ValueError):
                pack.build(root, a, commit)
            manifest = a / "release-manifest.json"
            bad = copy.deepcopy(m)
            bad["files"][0]["sha256"] = "0" * 64
            manifest.write_text(json.dumps(bad), encoding="utf-8")
            with self.assertRaises(ValueError):
                pack.verify(a)
            manifest.write_text(json.dumps(m), encoding="utf-8")
            z = a / m["archive"]["name"]
            data = bytearray(z.read_bytes())
            data[30] ^= 1
            z.write_bytes(data)
            with self.assertRaises(ValueError):
                pack.verify(a)


if __name__ == "__main__":
    unittest.main()
