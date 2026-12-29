"""Stamp all footers with the latest website commit date during publication."""
from datetime import datetime
from pathlib import Path
import re
import subprocess
from zoneinfo import ZoneInfo

SITE = Path(__file__).resolve().parents[1]
TIMEZONE = ZoneInfo('Asia/Taipei')
MONTHS = ('January', 'February', 'March', 'April', 'May', 'June',
          'July', 'August', 'September', 'October', 'November', 'December')


def latest_update():
    result = subprocess.run(
        ['git', 'log', '-1', '--format=%cI', '--', '.'],
        cwd=SITE, capture_output=True, text=True, check=False,
    )
    if result.returncode == 0 and result.stdout.strip():
        return datetime.fromisoformat(result.stdout.strip()).astimezone(TIMEZONE)

    # Local checkouts without Git: use the latest relevant file modification.
    files = [path for path in SITE.rglob('*')
             if path.is_file()
             and not any(part.startswith('.') for part in path.relative_to(SITE).parts)
             and path.suffix.lower() in {
                 '.html', '.css', '.js', '.jpg', '.jpeg', '.png', '.svg', '.webp',
                 '.pdf', '.docx', '.zip',
             }]
    return datetime.fromtimestamp(max(path.stat().st_mtime for path in files), TIMEZONE)


def main():
    updated = latest_update()
    date = updated.date().isoformat()
    label = f'{MONTHS[updated.month - 1]} {updated.day}, {updated.year}'
    pattern = r'(<span class="footer-updated">[^<]*<time)(?:\s+[^>]*)?>[^<]*(</time></span>)'
    count = 0
    for page in SITE.glob('*.html'):
        original = page.read_text(encoding='utf-8')
        replacement = rf'\1 datetime="{date}">{label}\2'
        text, matches = re.subn(pattern, replacement, original)
        if matches:
            if text != original:
                page.write_text(text, encoding='utf-8')
            count += 1
    if count == 0:
        raise RuntimeError('No footer update dates found.')
    print(f'Updated {count} page footers: {label} (Asia/Taipei)')


if __name__ == '__main__':
    main()
