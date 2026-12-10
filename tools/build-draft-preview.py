#!/usr/bin/env python3
"""Build a session-only, unapproved appliance preview JSON from a validated ZIP.
No network, no approval or repository changes. Refuses to overwrite output.
"""
import argparse
import base64
import json
from pathlib import Path
import runpy
import zipfile

HERE = Path(__file__).resolve().parent

def build(archive, region_file=None):
    book = runpy.run_path(str(HERE / 'validate-book-review.py'))
    region = runpy.run_path(str(HERE / 'validate-region-review.py'))
    require = book['require']
    with zipfile.ZipFile(archive) as z:
        names = z.namelist()
        require(len(names) == len(set(names)), 'Duplicate archive paths')
        require('manifest.json' in names and z.getinfo('manifest.json').file_size <= 1_000_000, 'Invalid manifest')
        manifest = json.loads(z.read('manifest.json'))
        require(isinstance(manifest, list) and 1 <= len(manifest) <= 6, 'Expected 1–6 images per pack')
        if region_file is None:
            require(z.getinfo('region-candidates.json').file_size <= 100_000, 'Region review too large')
            review = json.loads(z.read('region-candidates.json'))
        else:
            require(region_file.stat().st_size <= 100_000, 'Region review too large')
            review = json.loads(region_file.read_text(encoding='utf-8'))
        region['validate'](archive, review)
        by_id = {r['id']: r for r in review['entries']}
        active = set()
        entries, total = [], 0
        for a in manifest:
            _, data = book['validate_asset'](a, z, set(names), active)
            require(a['review'] == 'draft', 'Only draft images are permitted')
            total += len(data)
            require(total <= 9_000_000, 'Pack image budget exceeded')
            entry = {k: a[k] for k in ('id', 'kind', 'creator', 'revision', 'width', 'height', 'bytes', 'sha256', 'review')}
            entry['regions'] = [{k:r[k] for k in ('part', 'x', 'y', 'zoom')} for r in by_id[a['id']]['regions']]
            entry['webp'] = base64.b64encode(data).decode('ascii')
            entries.append(entry)
    pack = {'schemaVersion': 1, 'kind': 'denki-local-draft-preview', 'review': 'draft', 'entries': entries}
    output = json.dumps(pack, ensure_ascii=False, separators=(',', ':'), allow_nan=False) + '\n'
    require(len(output.encode('utf-8')) <= 16_000_000, 'JSON budget exceeded')
    return output, len(entries), sum(len(a['regions']) for a in entries)

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('archive', type=Path)
    p.add_argument('output', type=Path)
    p.add_argument('--regions', type=Path, help='Optional matching draft region JSON')
    args = p.parse_args()
    output, count, positions = build(args.archive, args.regions)
    with args.output.open('x', encoding='utf-8', newline='\n') as f:
        f.write(output)
    print(f'Built {count} draft images, {positions} candidate regions. Approval unchanged.')

if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, TypeError, KeyError, zipfile.BadZipFile) as e:
        raise SystemExit(f'Validation failed: {e}')
