"""Daily download log for Grounded Word.
Reads GitHub's download counts for the app (APK) and the library (books), adds today's row to downloads.csv
and rewrites README.md as an easy-to-read table. Run by .github/workflows/downloads.yml; output goes to the "stats" branch."""
import csv, datetime, json, os, sys, urllib.request

OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
TOKEN = os.environ.get('GITHUB_TOKEN', '')

def releases(repo):
    out, page = [], 1
    while True:
        req = urllib.request.Request(f'https://api.github.com/repos/GroundedWord/{repo}/releases?per_page=100&page={page}',
                                     headers={'Accept': 'application/vnd.github+json', 'User-Agent': 'gw-downloads'})
        if TOKEN:
            req.add_header('Authorization', 'Bearer ' + TOKEN)
        got = json.load(urllib.request.urlopen(req, timeout=30))
        out += got
        if len(got) < 100:
            return out
        page += 1

def count(rels, test):
    return sum(a['download_count'] for r in rels for a in r.get('assets', []) if test(a['name'].lower()))

app = releases('grounded-word-app')
apk = count(app, lambda n: n.endswith('.apk'))
latest = next((r for r in app if not r.get('draft') and not r.get('prerelease')), None)
latest_name = latest['tag_name'] if latest else ''
latest_apk = sum(a['download_count'] for a in (latest or {}).get('assets', []) if a['name'].lower().endswith('.apk'))
try:
    lib = releases('grounded-word-library')
    core = count(lib, lambda n: n in ('core.zip', 'core.zip.001'))
    packs = count(lib, lambda n: (n.endswith('.zip') or n.endswith('.zip.001')) and not n.startswith('core.'))
except Exception as e:
    print('library counts not read:', e)
    core = packs = ''

today = datetime.date.today().isoformat()
path = os.path.join(OUT, 'downloads.csv')
head = ['date', 'apk_total', 'latest_version', 'latest_apk', 'core_library_total', 'other_books_total']
rows = list(csv.DictReader(open(path, encoding='utf-8'))) if os.path.exists(path) else []
rows = [r for r in rows if r['date'] != today]
rows.append(dict(zip(head, [today, apk, latest_name, latest_apk, core, packs])))
with open(path, 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=head); w.writeheader(); w.writerows(rows)

def diff(rows, i, key):
    try:
        return '+' + str(int(rows[i][key]) - int(rows[i - 1][key])) if i else ''
    except (ValueError, TypeError):
        return ''

lines = ['# Grounded Word downloads', '',
         'Updated every day by GitHub. **App downloads** counts every APK download (new installs, updates and tests).',
         '**Library setups** counts downloads of the core library: about one per new install, plus re-downloads when the core library is updated.', '',
         '| Date | App downloads (total) | New that day | Latest version | Its downloads | Library setups (total) | New that day | Other books |',
         '|---|---|---|---|---|---|---|---|']
for i in range(len(rows) - 1, max(-1, len(rows) - 61), -1):
    r = rows[i]
    lines.append(f"| {r['date']} | {r['apk_total']} | {diff(rows, i, 'apk_total')} | {r['latest_version']} | {r['latest_apk']} | "
                 f"{r['core_library_total']} | {diff(rows, i, 'core_library_total')} | {r['other_books_total']} |")
lines += ['', 'The last 60 days are shown. Every day is in downloads.csv.', '']
open(os.path.join(OUT, 'README.md'), 'w', encoding='utf-8').write('\n'.join(lines))
print('\n'.join(lines[7:9]))
