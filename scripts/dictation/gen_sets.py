"""Sinh 160 bài chép chính tả mới (40 cho mỗi nhóm tình huống) → src/data/seed/dictation-sets-g.json.

Cách dùng (chạy từ thư mục repo):
  python scripts/dictation/gen_sets.py            # sinh toàn bộ, bỏ qua bài đã có
  LIMIT=3 python scripts/dictation/gen_sets.py    # thử 3 bài

Mỗi bài: 12 câu tiếng Anh nối tiếp + bản dịch tiếng Việt. Chủ đề được chọn sao cho
groupOfTopic() (src/components/catalog/catalog-model.ts) xếp đúng nhóm mong muốn.
Khoá đã có trong tệp đích thì bỏ qua, nên chạy lại được sau khi bị ngắt.
"""

import concurrent.futures as cf
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
import chatgpt_cli as llm  # noqa: E402

OUT = ROOT / "src/data/seed/dictation-sets-g.json"
PROVIDER = os.environ.get("PROVIDER", "local")
LIMIT = int(os.environ.get("LIMIT", "0") or 0)
WORKERS = int(os.environ.get("WORKERS", "6"))

# nhóm → (chủ đề, trình độ xen kẽ). Chủ đề chọn để khớp đúng regex của groupOfTopic.
PLAN: dict[str, dict] = {
    "life": {
        "group_vi": "Tình huống đời sống",
        "topics": ["Ăn uống", "Mua sắm", "Đi lại", "Nhà cửa", "Thời tiết", "Du lịch", "Gia đình", "Giải trí", "Dịch vụ", "Thể thao"],
        "levels": ["A2", "A2", "B1", "B1"],
        "per_topic": 4,
    },
    "work": {
        "group_vi": "Môi trường công việc",
        "topics": ["Công việc văn phòng", "Nghề nghiệp", "Đàm phán", "Khởi nghiệp", "Tiền bạc", "Kinh tế", "Tình nguyện", "Nói trước đám đông"],
        "levels": ["B1", "B2", "B1", "B2", "B1"],
        "per_topic": 5,
    },
    "academic": {
        "group_vi": "Học thuật",
        "topics": ["Lịch sử", "Nghệ thuật", "Thư viện", "Bảo tàng", "Tâm lý", "Trí nhớ", "Kiến trúc", "Đại dương", "Vũ trụ", "Kỹ năng học"],
        "levels": ["B1", "B2", "C1", "B2"],
        "per_topic": 4,
    },
    "ielts": {
        "group_vi": "Chủ đề IELTS",
        "topics": ["Môi trường", "Công nghệ", "Truyền thông", "Giáo dục", "Đô thị", "Khí hậu", "Năng lượng", "Sức khỏe", "Xã hội", "Di cư"],
        "levels": ["B2", "C1", "B2", "C1"],
        "per_topic": 4,
    },
}

SYSTEM = (
    "Bạn viết bài luyện chép chính tả tiếng Anh cho người Việt. Chỉ trả về JSON hợp lệ, "
    "không có lời giải thích, không có khối markdown."
)

PROMPT = """Viết MỘT bài chép chính tả.
- Chủ đề: {topic} (nhóm: {group_vi})
- Trình độ CEFR: {level}
- Tình huống cụ thể (bài {k} trong chủ đề này): hãy chọn một cảnh khác hẳn các bài thường gặp, và tránh trùng với: {avoid}

Yêu cầu bắt buộc:
- Đúng 12 câu tiếng Anh nối tiếp, thành một đoạn mạch lạc như một đoạn nói ngắn.
- Mỗi câu 8 đến 16 từ, văn phong tự nhiên, phù hợp trình độ {level}.
- Không tên riêng người thật, không số lớn hơn 100, không ký hiệu, không dấu ngoặc, không dấu hai chấm.
- Câu tiếng Việt là bản dịch tự nhiên, sát nghĩa, không dịch từng chữ.

Trả về đúng dạng JSON này:
{{"title_vi": "...", "title_en": "...", "blurb_vi": "một câu tiếng Việt mô tả bài", "sentences": [{{"en": "...", "vi": "..."}}, ... 12 phần tử]}}"""


def load_existing() -> dict:
    if OUT.exists():
        return {s["id"]: s for s in json.loads(OUT.read_text(encoding="utf-8"))}
    return {}


def existing_max_order() -> int:
    """Số thứ tự lớn nhất đang dùng trong mọi tệp bộ đề."""
    best = 0
    for p in (ROOT / "src/data").glob("dictation-sets*.ts"):
        best = max([best, *[int(m) for m in re.findall(r"order: (\d+)", p.read_text(encoding="utf-8"))]])
    for p in (ROOT / "src/data/seed").glob("dictation-sets-*.json"):
        if p == OUT:
            continue
        best = max([best, *[int(s.get("order", 0)) for s in json.loads(p.read_text(encoding="utf-8"))]])
    return best


def existing_titles() -> set[str]:
    titles: set[str] = set()
    for p in (ROOT / "src/data").glob("dictation-sets*.ts"):
        titles.update(re.findall(r"title: '([^']+)'", p.read_text(encoding="utf-8")))
    for p in (ROOT / "src/data/seed").glob("dictation-sets-*.json"):
        for s in json.loads(p.read_text(encoding="utf-8")):
            titles.add(s["title"])
    return {t.strip().lower() for t in titles}


def valid(data: dict) -> bool:
    sents = data.get("sentences")
    if not isinstance(sents, list) or len(sents) != 12:
        return False
    for s in sents:
        en = (s.get("en") or "").strip()
        vi = (s.get("vi") or "").strip()
        words = len(en.split())
        if not en or not vi or words < 6 or words > 18:
            return False
        if re.search(r"[\[\]{}()\"]|\d{3,}", en):
            return False
    return bool(data.get("title_vi") and data.get("title_en") and data.get("blurb_vi"))


def parse(raw: str) -> dict | None:
    m = re.search(r"\{.*\}", raw, re.S)
    if not m:
        return None
    try:
        return json.loads(m.group(0))
    except json.JSONDecodeError:
        return None


def build_jobs(done: dict) -> list[dict]:
    jobs = []
    for group, cfg in PLAN.items():
        for topic in cfg["topics"]:
            for k in range(cfg["per_topic"]):
                level = cfg["levels"][(cfg["topics"].index(topic) * cfg["per_topic"] + k) % len(cfg["levels"])]
                jobs.append({"group": group, "group_vi": cfg["group_vi"], "topic": topic, "level": level, "k": k + 1})
    # Thứ tự cố định để khoá không đổi giữa các lần chạy.
    return [j for j in jobs if f"{j['group']}-{j['topic']}-{j['k']}" not in done]


def make_one(job: dict, avoid: str) -> dict | None:
    prompt = PROMPT.format(avoid=avoid, **job)
    for _ in range(3):
        try:
            raw = llm.query_chatgpt(prompt, system=SYSTEM, provider=PROVIDER)
        except Exception as e:  # mạng lỗi: thử lại
            print("lỗi gọi model:", e, flush=True)
            continue
        data = parse(raw)
        if data and valid(data):
            return data
    return None


def main() -> None:
    results = load_existing()
    done_keys = {s["key"] for s in results.values() if "key" in s}
    jobs = build_jobs(done_keys)
    if LIMIT:
        jobs = jobs[:LIMIT]
    base = existing_max_order()
    titles = existing_titles()
    print(f"cần sinh {len(jobs)} bài; số thứ tự bắt đầu từ {base + 1}", flush=True)

    next_order = base + 1 + len(results)
    with cf.ThreadPoolExecutor(max_workers=WORKERS) as pool:
        futures = {pool.submit(make_one, j, "bài khác trong cùng chủ đề"): j for j in jobs}
        for fut in cf.as_completed(futures):
            job = futures[fut]
            data = fut.result()
            if data is None or data["title_en"].strip().lower() in titles:
                print("bỏ qua (không hợp lệ hoặc trùng tên):", job["topic"], job["k"], flush=True)
                continue
            titles.add(data["title_en"].strip().lower())
            sid = f"set-{next_order}"
            entry = {
                "id": sid,
                "key": f"{job['group']}-{job['topic']}-{job['k']}",
                "order": next_order,
                "title": data["title_vi"].strip(),
                "titleEn": data["title_en"].strip(),
                "blurb": data["blurb_vi"].strip(),
                "level": job["level"],
                "topic": job["topic"],
                "accentHint": "Anh – Mỹ",
                "sentences": [{"en": s["en"].strip(), "vi": s["vi"].strip()} for s in data["sentences"]],
            }
            next_order += 1
            results[sid] = entry
            OUT.parent.mkdir(parents=True, exist_ok=True)
            OUT.write_text(json.dumps(sorted(results.values(), key=lambda s: s["order"]), ensure_ascii=False, indent=1), encoding="utf-8")
            print(f"xong {sid} {job['group']}/{job['topic']} {job['level']} · {entry['titleEn']}", flush=True)

    print(f"tổng: {len(results)} bài trong {OUT.name}", flush=True)


if __name__ == "__main__":
    main()
