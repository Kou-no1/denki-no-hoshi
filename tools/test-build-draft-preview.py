#!/usr/bin/env python3
"""Regression tests for local-only preview conversion using synthetic fixtures."""
import base64
import json
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
import unittest
import zipfile

HERE = Path(__file__).resolve().parent
fixtures = runpy.run_path(str(HERE / 'test-validate-book-review.py'))
TOOL = HERE / 'build-draft-preview.py'
DATA = fixtures['WEBP']

class PreviewTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)

    def pack(self, mutate=None):
        a = fixtures['fixture']('appliance-led-lamp')
        m = [a]
        r = dict(schemaVersion=1, kind='denki-draft-region-review', review='draft',
                 entries=[dict(id=a['id'], revision=a['revision'], sha256=a['sha256'],
                               regions=[dict(part=4,x=.5,y=.5,zoom=2)],note='QA')])
        if mutate:
            mutate(m,r)
        archive = self.root / 'review.zip'
        with zipfile.ZipFile(archive,'w') as z:
            z.writestr('manifest.json',json.dumps(m))
            z.writestr('region-candidates.json',json.dumps(r))
            z.writestr('assets/book/appliance-led-lamp-cutaway-r1.webp',DATA)
        return archive,r

    def invoke(self,archive,out,*args,ok=True):
        before = archive.read_bytes()
        result = subprocess.run([sys.executable,str(TOOL),str(archive),str(out),*map(str,args)],
                                capture_output=True,text=True)
        self.assertEqual(result.returncode==0,ok,result.stdout+result.stderr)
        self.assertEqual(archive.read_bytes(),before)

    def test_valid_and_existing_output(self):
        archive,_ = self.pack()
        out = self.root / 'preview.json'
        self.invoke(archive,out)
        original = out.read_bytes()
        pack = json.loads(original)
        self.assertEqual(pack['review'],'draft')
        self.assertEqual(len(pack['entries']),1)
        row = pack['entries'][0]
        self.assertEqual(row['regions'][0]['part'],4)
        self.assertEqual(base64.b64decode(row['webp'],validate=True),DATA)
        self.assertNotIn('note',row)
        self.invoke(archive,out,ok=False)
        self.assertEqual(out.read_bytes(),original)

    def test_external_matching_region_review(self):
        archive,r = self.pack()
        r['entries'][0]['regions'][0]['zoom'] = 3
        ext = self.root / 'regions.json'
        ext.write_text(json.dumps(r),encoding='utf-8')
        out = self.root / 'preview.json'
        self.invoke(archive,out,'--regions',ext)
        self.assertEqual(json.loads(out.read_text())['entries'][0]['regions'][0]['zoom'],3)

    def test_invalid_inputs(self):
        for mutate in [
            lambda m,r:m[0].update(review='approved'),
            lambda m,r:r['entries'][0].update(sha256='0'*64),
            lambda m,r:r['entries'][0]['regions'][0].update(part=5),
            lambda m,r:m[0].update(width=9999),
            lambda m,r:r.update(review='approved')
        ]:
            with self.subTest(mutate=mutate):
                archive,_=self.pack(mutate)
                out=self.root/'preview.json'
                self.invoke(archive,out,ok=False)
                self.assertFalse(out.exists())

if __name__=='__main__':
    unittest.main(verbosity=2)
