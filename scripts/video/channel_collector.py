"""Công cụ thu thập video, phụ đề và dịch song ngữ cho từng kênh.

Dùng cho từng worker trong swarm:
  python scripts/video/channel_collector.py fetch --channel "Kurzgesagt" --query "ytsearch10:Kurzgesagt" --slug "kurzgesagt" --level "B2" --topic "Khoa học" --limit 2
  python scripts/video/channel_collector.py import --slug "kurzgesagt"
"""

import argparse
import json
import os
import re
import sys
import urllib.request
import yt_dlp

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SUBS_DIR = os.path.join(ROOT, 'public', 'video-subs')
SEED_LIB = os.path.join(ROOT, 'src', 'data', 'seed', 'video-library', 'index.json')
SEED_BIL = os.path.join(ROOT, 'src', 'data', 'seed', 'bilingual-videos.json')
IMPORT_DIR = os.path.join(ROOT, 'data', 'channel-import')


def get_existing_ids():
    existing = set()
    if os.path.exists(SEED_LIB):
        try:
            for v in json.load(open(SEED_LIB, encoding='utf-8')):
                if isinstance(v, dict) and 'id' in v:
                    existing.add(v['id'])
        except Exception:
            pass
    if os.path.exists(SEED_BIL):
        try:
            data = json.load(open(SEED_BIL, encoding='utf-8'))
            for v in data.get('videos', []):
                if 'id' in v:
                    existing.add(v['id'])
            for vid in data.get('prepared', {}):
                existing.add(vid)
        except Exception:
            pass
    if os.path.exists(SUBS_DIR):
        for f in os.listdir(SUBS_DIR):
            if f.endswith('.json') and not f.startswith('_'):
                existing.add(f[:-5])
    return existing


def clean(t: str) -> str:
    t = re.sub(r'\[[^\]]*\]|\([^)]*\)', ' ', t)
    t = t.replace('\u200b', '').replace('\n', ' ')
    return re.sub(r'\s+', ' ', t).strip()


def cues_from_json3(data: dict):
    out = []
    for ev in data.get('events', []):
        segs = ev.get('segs')
        if not segs or 'tStartMs' not in ev:
            continue
        text = clean(''.join(s.get('utf8', '') for s in segs))
        if not text:
            continue
        start = ev['tStartMs'] / 1000.0
        end = start + ev.get('dDurationMs', 0) / 1000.0
        out.append((start, end, text))
    return out


def words_from_json3(data: dict):
    words = []
    for ev in data.get('events', []):
        segs = ev.get('segs')
        if not segs or 'tStartMs' not in ev:
            continue
        for s in segs:
            w = clean(s.get('utf8', ''))
            if not w:
                continue
            words.append((ev['tStartMs'] / 1000.0 + s.get('tOffsetMs', 0) / 1000.0, w))
    return words


def sentences_manual(cues):
    out, buf, start, end = [], [], None, 0.0
    for s, e, t in cues:
        if start is None:
            start = s
        buf.append(t)
        end = max(end, e)
        joined = ' '.join(buf)
        if re.search(r'[.?!…]["”’)]*$', t) or len(joined) > 230:
            out.append({'start': round(start, 2), 'end': round(end, 2), 'text': joined})
            buf, start = [], None
    if buf and start is not None:
        out.append({'start': round(start, 2), 'end': round(end, 2), 'text': ' '.join(buf)})
    return out


def sentences_auto(words):
    out, line, t0, last = [], [], None, 0.0
    for t, w in words:
        if line and (t - last > 0.7 or len(line) >= 16):
            out.append({'start': round(t0, 2), 'end': round(t, 2), 'text': ' '.join(line)})
            line, t0 = [], None
        if t0 is None:
            t0 = t
        line.append(w)
        last = t
    if line:
        out.append({'start': round(t0, 2), 'end': round(last + 0.8, 2), 'text': ' '.join(line)})
    return out


def pick_track(info: dict):
    subs = info.get('subtitles') or {}
    auto = info.get('automatic_captions') or {}
    for table, kind in ((subs, 'manual'), (auto, 'auto')):
        keys = [k for k in table if k == 'en' or k.startswith('en-') or k == 'en-orig']
        keys.sort(key=lambda k: (0 if k == 'en' else 1 if k == 'en-orig' else 2, k))
        for k in keys:
            for f in table[k]:
                if f.get('ext') == 'json3' and f.get('url'):
                    return kind, k, f['url']
    return None


def fetch_json(url: str) -> dict:
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode('utf-8'))


def fetch_channel(args):
    target_dir = os.path.join(IMPORT_DIR, args.slug)
    os.makedirs(target_dir, exist_ok=True)
    existing_ids = get_existing_ids()

    # Search videos
    ydl_opts = {
        'quiet': True,
        'extract_flat': True,
        'skip_download': True,
    }
    candidates = []
    print(f"[{args.slug}] Đang tìm kiếm video với query: {args.query}...")
    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        res = ydl.extract_info(args.query, download=False)
        for entry in res.get('entries', []):
            vid = entry.get('id')
            title = entry.get('title')
            duration = entry.get('duration')
            # Video phù hợp cho luyện nghe: 60s - 1200s (1 - 20 phút)
            if not vid or vid in existing_ids:
                continue
            if duration and (duration < 60 or duration > 1200):
                continue
            candidates.append({
                'id': vid,
                'title': title,
                'channel': args.channel,
                'level': args.level,
                'topic': args.topic,
                'durationSeconds': duration,
            })
            if len(candidates) >= args.limit * 4:
                break

    print(f"[{args.slug}] Tìm thấy {len(candidates)} ứng viên hợp lệ. Đang kiểm tra và trích xuất phụ đề...")
    success = []
    extract_opts = {'quiet': True, 'skip_download': True, 'socket_timeout': 30}
    with yt_dlp.YoutubeDL(extract_opts) as ydl:
        for item in candidates:
            vid = item['id']
            try:
                info = ydl.extract_info(f'https://www.youtube.com/watch?v={vid}', download=False)
                track = pick_track(info)
                if not track:
                    continue
                kind, lang, url = track
                data = fetch_json(url)
                sents = sentences_manual(cues_from_json3(data)) if kind == 'manual' else sentences_auto(words_from_json3(data))
                if len(sents) < 8 or len(sents) > 250:
                    continue

                # Lưu draft và file .en.txt
                draft = {
                    'videoId': vid,
                    'title': item['title'],
                    'channel': args.channel,
                    'level': args.level,
                    'topic': args.topic,
                    'durationSeconds': item['durationSeconds'],
                    'source': kind,
                    'lang': lang,
                    'sentences': sents,
                }
                with open(os.path.join(target_dir, f'{vid}.draft.json'), 'w', encoding='utf-8') as f:
                    json.dump(draft, f, ensure_ascii=False, indent=2)

                en_lines = [s['text'].replace('\n', ' ').strip() for s in sents]
                with open(os.path.join(target_dir, f'{vid}.en.txt'), 'w', encoding='utf-8', newline='\n') as f:
                    f.write('\n'.join(en_lines) + '\n')

                print(f"[{args.slug}]  -> Sẵn sàng: {vid} | {item['title'][:40]} | {len(sents)} câu ({kind})")
                success.append(item)
                existing_ids.add(vid)
                if len(success) >= args.limit:
                    break
            except Exception as e:
                print(f"[{args.slug}]  -> Lỗi {vid}: {e}")
                continue

    with open(os.path.join(target_dir, 'summary.json'), 'w', encoding='utf-8') as f:
        json.dump(success, f, ensure_ascii=False, indent=2)

    print(f"[{args.slug}] Hoàn tất fetch: {len(success)}/{args.limit} video. File .en.txt đã sẵn sàng để dịch tại: {target_dir}")


def import_channel(args):
    target_dir = os.path.join(IMPORT_DIR, args.slug)
    if not os.path.exists(target_dir):
        print(f"Thư mục không tồn tại: {target_dir}")
        return

    os.makedirs(SUBS_DIR, exist_ok=True)
    imported_videos = []
    draft_files = [f for f in os.listdir(target_dir) if f.endswith('.draft.json')]

    for df in draft_files:
        vid = df.replace('.draft.json', '')
        draft_path = os.path.join(target_dir, df)
        vi_path = os.path.join(target_dir, f'{vid}.vi.txt')
        if not os.path.exists(vi_path):
            print(f"[{args.slug}] Chưa có file dịch: {vid}.vi.txt")
            continue

        draft = json.load(open(draft_path, encoding='utf-8'))
        sents = draft['sentences']
        with open(vi_path, encoding='utf-8') as f:
            vi_lines = [line.strip() for line in f.read().rstrip('\n').split('\n')]

        if len(vi_lines) != len(sents):
            print(f"[{args.slug}] LỖI LỆCH DÒNG {vid}: {len(vi_lines)} dòng vi vs {len(sents)} câu en")
            continue
        if any(not line for line in vi_lines):
            print(f"[{args.slug}] CẢNH BÁO {vid}: có dòng dịch rỗng")
            continue

        # Ghi file chuẩn public/video-subs/<vid>.json
        final_subs = {
            'videoId': vid,
            'source': draft.get('source', 'manual'),
            'lang': draft.get('lang', 'en'),
            'sentences': sents,
            'vi': vi_lines,
        }
        with open(os.path.join(SUBS_DIR, f'{vid}.json'), 'w', encoding='utf-8') as f:
            json.dump(final_subs, f, ensure_ascii=False, separators=(',', ':'))

        imported_videos.append({
            'id': vid,
            'title': draft['title'],
            'channel': draft['channel'],
            'level': draft['level'],
            'topic': draft['topic'],
            'durationSeconds': draft['durationSeconds'],
            'sentences': sents,
            'vi': vi_lines,
        })
        print(f"[{args.slug}] -> Nhập thành công: {vid} ({len(sents)} câu + bản dịch)")

    with open(os.path.join(target_dir, 'imported.json'), 'w', encoding='utf-8') as f:
        json.dump(imported_videos, f, ensure_ascii=False, indent=2)

    print(f"[{args.slug}] Đã nhập hoàn tất {len(imported_videos)} video vào public/video-subs.")


def main():
    p = argparse.ArgumentParser()
    sub = p.add_subparsers(dest='cmd')

    pf = sub.add_parser('fetch')
    pf.add_argument('--channel', required=True)
    pf.add_argument('--query', required=True)
    pf.add_argument('--slug', required=True)
    pf.add_argument('--level', default='B1')
    pf.add_argument('--topic', default='Kiến thức phổ thông')
    pf.add_argument('--limit', type=int, default=2)

    pi = sub.add_parser('import')
    pi.add_argument('--slug', required=True)

    args = p.parse_args()
    if args.cmd == 'fetch':
        fetch_channel(args)
    elif args.cmd == 'import':
        import_channel(args)
    else:
        p.print_help()


if __name__ == '__main__':
    main()
