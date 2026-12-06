"""Dựng PDF "Band 9 — Tất cả tính năng" từ docs/tinh-nang.md (đã kiểm kê từ code) bằng Chrome headless.
python scripts/docs/build_features_pdf.py   ->  docs/Band9-Tinh-nang.pdf
python scripts/docs/build_features_pdf.py --notes   ->  docs/Band9-Tinh-nang-ghi-chu.pdf (thêm ghi chú viết tay từ docs/tinh-nang-ghi-chu.json)
Định dạng docs/tinh-nang.md: `## Tiêu đề mảng`, gạch đầu dòng `- ` (có thể thụt hai cấp bằng 2 dấu cách), đoạn văn thường,
**đậm** trong dòng. Dòng đầu tiên bắt đầu bằng `# ` là tiêu đề tài liệu; khối `> ` ngay sau đó là lời mở."""
import html, io, json, os, pathlib, re, subprocess, sys, datetime, urllib.parse
sys.stdout.reconfigure(encoding="utf-8")

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / "docs" / "tinh-nang.md"
OUT_PDF = ROOT / "docs" / "Band9-Tinh-nang.pdf"
TMP = ROOT / "tmp-art" / "_tinh-nang.html"
NOTES_SRC = ROOT / "docs" / "tinh-nang-ghi-chu.json"
NOTES_PDF = ROOT / "docs" / "Band9-Tinh-nang-ghi-chu.pdf"
NOTES_TMP = ROOT / "tmp-art" / "_tinh-nang-ghi-chu.html"
PENS = {"blue": "#1F4FB4", "red": "#C4232B", "green": "#1F7A45"}
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"


def inline(s: str) -> str:
    s = html.escape(s, quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"`(.+?)`", r"<code>\1</code>", s)
    return s


def parse(md: str):
    title, lead, sections, cur = "", [], [], None
    for raw in md.splitlines():
        line = raw.rstrip()
        if line.startswith("# "):
            title = line[2:].strip()
        elif line.startswith("> "):
            lead.append(line[2:])
        elif line.startswith("## "):
            cur = {"h": line[3:].strip(), "items": []}
            sections.append(cur)
        elif cur is not None and line.strip():
            m = re.match(r"^(\s*)[-*] (.*)$", line)
            if m:
                cur["items"].append(("li2" if len(m.group(1)) >= 2 else "li", m.group(2)))
            elif line.startswith("### "):
                cur["items"].append(("h3", line[4:].strip()))
            else:
                cur["items"].append(("p", line.strip()))
    return title, lead, sections


def _svg_uri(svg: str) -> str:
    return 'url("data:image/svg+xml,' + urllib.parse.quote(svg, safe="/:=' ") + '")'


def notes_css() -> str:
    """CSS bản ghi chú kiểu vở kẻ ngang viết tay: dòng kẻ, chữ Patrick Hand, bút dạ vàng/xanh/hồng,
    gạch chân đỏ, khung bao câu, chữ đỏ viết chen phía trên, ghi chú lề (NOTEBOOK)."""
    out = []
    for name, col in PENS.items():
        out.append(f".m-ul-{name}{{text-decoration:underline wavy {col} 1.1pt;text-underline-offset:2.4pt;text-decoration-skip-ink:none}}")
        out.append(f".m-strike-{name}{{text-decoration:line-through solid {col} 1.6pt;color:#7a7468}}")
        out.append(f".m-circle-{name}{{border:1.5pt solid {col};border-radius:48% 52% 46% 54% / 58% 44% 56% 42%;padding:0 2mm;margin:0 -.5mm;display:inline-block;line-height:1.05;transform:rotate(-1.2deg)}}")
        out.append(f".m-box-{name}{{border:1.2pt solid {col};border-radius:2px;padding:0 1mm;-webkit-box-decoration-break:clone;box-decoration-break:clone}}")
        out.append(f".m-above-{name}{{position:relative;text-decoration:underline wavy {col} 1pt;text-underline-offset:2.4pt}}")
        out.append(f".m-above-{name}::before{{content:attr(data-sup);position:absolute;left:50%;bottom:calc(100% - 4.5pt);transform:translateX(-50%) rotate(-3deg);white-space:nowrap;font-size:10pt;line-height:1;color:{col};text-decoration:none}}")
        out.append(f".note.{name}{{color:{col}}}")
    return """
:root{--lh:30px}
@page{size:A4;margin:34pt 0 65.39pt 0;@bottom-center{content:counter(page);font:400 10pt 'Patrick Hand',cursive;color:#8a8576}}
@page :first{margin:0}
html{background:#FFFEF8}
body{font:400 12pt/var(--lh) 'Patrick Hand','Segoe Print',cursive;color:#262a33;background:#FFFEF8}
.ruled{background-image:linear-gradient(to bottom,rgba(191,211,236,0) calc(100% - .7pt),#BFD3EC calc(100% - .7pt)),linear-gradient(#E7A3A3,#E7A3A3),linear-gradient(#E7A3A3,#E7A3A3);background-size:100% var(--lh),.4mm 100%,.35mm 100%;background-position:0 -2.6pt,15.5mm 0,17mm 0;background-repeat:repeat-y,no-repeat,no-repeat;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.wrap{padding:0 64mm 0 21mm}
.intro{padding:0 14mm 0 21mm;page-break-after:always}
.intro h2{font:400 26pt/calc(var(--lh)*2) 'Patrick Hand',cursive;margin:0}
.intro .lead p{font-size:12pt;line-height:var(--lh);margin:0 0 var(--lh)}
.toc{margin:0;columns:2;column-gap:10mm}
.toc li{margin:0;line-height:var(--lh);break-inside:avoid}
.toc li::before{font:400 10pt 'Patrick Hand',cursive;color:#B04A4A}
.toc a{color:#262a33}
section{margin:0;padding-bottom:var(--lh)}
section .no{font:400 10pt/var(--lh) 'Patrick Hand',cursive;color:#B04A4A;letter-spacing:.08em;margin:0}
section h2{font:400 25pt/calc(var(--lh)*2) 'Patrick Hand',cursive;border:0;padding:0;margin:0;width:fit-content;background:linear-gradient(transparent 62%,rgba(255,226,60,.6) 62%,rgba(255,226,60,.6) 92%,transparent 92%)}
section h3{font:400 14pt/var(--lh) 'Patrick Hand',cursive;margin:0}
ul{margin:0;padding-left:7mm}
li{margin:0;line-height:var(--lh);position:relative;break-inside:avoid}
li.li2{margin-left:4mm;list-style:'– ';color:#262a33}
p{margin:0 0 var(--lh);line-height:var(--lh);position:relative}
b{font-weight:700}
code{font:500 9.5pt/0 'IBM Plex Mono',monospace;background:rgba(255,226,60,.35);padding:.5pt 1.2mm;border-radius:1mm}
.m-hl{background:linear-gradient(100deg,rgba(255,226,60,0) 0%,rgba(255,226,60,.8) 2.5%,rgba(255,226,60,.8) 96%,rgba(255,226,60,0) 100%);padding:0 1px;border-radius:2px 5px 3px 6px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.m-hlg{background:linear-gradient(100deg,rgba(130,214,70,0) 0%,rgba(130,214,70,.62) 2.5%,rgba(130,214,70,.62) 96%,rgba(130,214,70,0) 100%);padding:0 1px;border-radius:3px 6px 4px 5px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.m-hlp{background:linear-gradient(100deg,rgba(255,120,150,0) 0%,rgba(255,120,150,.5) 2.5%,rgba(255,120,150,.5) 96%,rgba(255,120,150,0) 100%);padding:0 1px;border-radius:4px 3px 6px 3px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.note{position:absolute;left:calc(100% + 9mm);top:1.5mm;width:42mm;font:400 12.5pt/1.1 'Patrick Hand','Segoe Print',cursive;transform:rotate(-1.6deg);transform-origin:0 0}
.note svg{position:absolute;left:-8.5mm;top:1.2mm;width:7.5mm;height:4mm;overflow:visible}
.legend{height:calc(var(--lh)*3);box-sizing:border-box;padding:0 4mm;border:1px dashed #b9ae92;border-radius:2mm;display:flex;flex-wrap:wrap;align-content:center;column-gap:6mm;font:400 12.5pt/var(--lh) 'Patrick Hand',cursive;transform:rotate(-.5deg);margin-bottom:var(--lh)}
.legend>span{display:block}
.sticker{position:absolute;right:20mm;top:22mm;font:400 24pt/1 'Patrick Hand',cursive;color:#F4D35E;border:2px solid #F4D35E;border-radius:3mm;padding:3mm 5mm;transform:rotate(6deg)}
""" + "\n".join(out)


def apply_notes(raw: str, rendered: str, ann: dict) -> str:
    """Gắn dấu bút (marks) vào đoạn đã dựng và thêm ghi chú lề (note)."""
    pen = (ann.get("note") or {}).get("pen", "blue")
    for mk in ann.get("marks", []):
        t = html.escape(mk["text"], quote=False)
        if rendered.count(t) < 1:
            sys.exit(f"Không thấy đoạn cần đánh dấu: {mk['text']!r} trong: {raw[:70]!r}")
        kind = mk.get("t", "hl")
        mpen = mk.get("pen", "red" if kind == "above" else pen)
        if kind in ("hl", "hlg", "hlp"):
            span = f'<span class="m-{kind}">{t}</span>'
        elif kind == "above":
            span = f'<span class="m-above-{mpen}" data-sup="{html.escape(mk["sup"])}">{t}</span>'
        else:
            span = f'<span class="m-{kind}-{mpen}">{t}</span>'
        rendered = rendered.replace(t, span, 1)
    note = ann.get("note")
    if note:
        arrow = '<svg viewBox="0 0 30 14"><path d="M29 8 C21 2 11 2 2 7 M2 7 L8 2.5 M2 7 L9 11.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
        rendered += f'<aside class="note {pen}">{arrow}{html.escape(note["text"], quote=False)}</aside>'
    return rendered


def match_notes(sections, notes):
    """Mỗi ghi chú có `item` là đoạn chữ duy nhất trong dòng markdown; trả về {(mảng, chỉ số dòng): ghi chú}."""
    found = {}
    for ann in notes:
        hits = [(i, j) for i, s in enumerate(sections) for j, (_, text) in enumerate(s["items"]) if ann["item"] in text]
        if len(hits) != 1:
            sys.exit(f"Ghi chú {ann['item']!r} khớp {len(hits)} dòng (cần đúng 1)")
        found[hits[0]] = ann
    return found


def build_html(title, lead, sections, notes=None):
    anns = match_notes(sections, notes) if notes else {}
    toc = "".join(f'<li><a href="#s{i}">{html.escape(s["h"])}</a></li>' for i, s in enumerate(sections))
    body = []
    for i, s in enumerate(sections):
        parts, ul = [], 0
        for j, (kind, text) in enumerate(s["items"]):
            rendered = inline(text)
            if (i, j) in anns:
                rendered = apply_notes(text, rendered, anns[(i, j)])
            if kind in ("li", "li2"):
                if not ul:
                    parts.append("<ul>")
                    ul = 1
                parts.append(f'<li class="{kind}">{rendered}</li>')
            else:
                if ul:
                    parts.append("</ul>")
                    ul = 0
                parts.append(f"<h3>{inline(text)}</h3>" if kind == "h3" else f"<p>{rendered}</p>")
        if ul:
            parts.append("</ul>")
        body.append(f'<section id="s{i}"><div class="no">{i + 1:02d}</div><h2>{html.escape(s["h"])}</h2>{"".join(parts)}</section>')
    today = datetime.date.today().strftime("%d/%m/%Y")
    leadh = "".join(f"<p>{inline(x)}</p>" for x in lead if x.strip())
    extra_css = notes_css() if notes else ""
    legend = ('<div class="legend"><span style="color:#1F4FB4">xanh dương = so với bản cũ</span><span style="color:#C4232B">đỏ = cần xử lý, chưa kiểm</span><span style="color:#1F7A45">xanh lá = điểm đáng giữ</span><span><span class="m-hl">vàng</span> = số liệu mới</span><span><span class="m-hlp">hồng</span> = giới hạn, rủi ro</span></div>' if notes else "")
    sticker = '<div class="sticker">bản có ghi chú</div>' if notes else ""
    open_wrap, close_wrap = ('<div class="wrap ruled">', "</div>") if notes else ("", "")
    intro_cls = "intro ruled" if notes else "intro"
    return f"""<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>{html.escape(title)}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;800&family=IBM+Plex+Mono:wght@500&family=Patrick+Hand&display=swap">
<style>
@page{{size:A4;margin:18mm 16mm 20mm;@bottom-center{{content:counter(page);font:500 8pt 'IBM Plex Mono',monospace;color:#8F6E36}}}}
@page :first{{margin:0}}
*{{box-sizing:border-box}}
body{{margin:0;font:400 10.6pt/1.55 "Inter","Segoe UI",Arial,sans-serif;color:#1B1A17}}
.cover{{position:relative;height:297mm;padding:30mm 22mm;background:#14213D;color:#F2EFE6;page-break-after:always;display:flex;flex-direction:column;justify-content:space-between}}
.cover .tag{{font:500 9pt "IBM Plex Mono",monospace;letter-spacing:.16em;text-transform:uppercase;color:#D4B16A}}
.cover h1{{font-weight:800;font-size:40pt;line-height:1.1;margin:10mm 0 6mm;letter-spacing:-.01em;max-width:150mm}}
.cover .sub{{font-size:14pt;line-height:1.5;max-width:140mm;color:#D8D4C6}}
.cover .meta{{font-size:10pt;color:#B4AF9F}}
.cover .gold{{width:30mm;height:2mm;background:#D4B16A;margin-top:8mm}}
.intro{{page-break-after:always}}
.intro h2{{font-size:18pt;margin:0 0 5mm}}
.intro .lead p{{font-size:11.5pt;margin:0 0 3mm}}
.toc{{columns:2;column-gap:10mm;padding:0;list-style:none;counter-reset:t;margin:6mm 0 0}}
.toc li{{counter-increment:t;margin:0 0 2.2mm;break-inside:avoid}}
.toc li::before{{content:counter(t,decimal-leading-zero) "  ";font:500 8.5pt "IBM Plex Mono",monospace;color:#8F6E36}}
.toc a{{color:#1B1A17;text-decoration:none}}
section{{margin:0 0 9mm}}
section h2{{font-size:16pt;font-weight:800;margin:0 0 3mm;padding-top:2mm;border-top:1.2pt solid #8F6E36;break-after:avoid}}
section .no{{break-after:avoid;font:500 8.5pt "IBM Plex Mono",monospace;color:#8F6E36;letter-spacing:.1em;margin-top:2mm}}
section h3{{font-size:11.5pt;margin:4mm 0 1.5mm;break-after:avoid}}
ul{{margin:0 0 2mm;padding-left:5mm}}
li{{margin:0 0 1.6mm;break-inside:avoid}}
li.li2{{margin-left:5mm;list-style:circle;color:#3B382F}}
p{{margin:0 0 2.5mm}}
b{{font-weight:600}}
code{{font:500 9pt "IBM Plex Mono",monospace;background:#F3EBD8;padding:0 1.2mm;border-radius:1mm}}
{extra_css}
</style></head><body>
<div class="cover">{sticker}<div><div class="tag">Band 9 · Tài liệu tính năng</div><h1>{html.escape(title)}</h1><div class="sub">Danh sách đầy đủ những gì ứng dụng làm được, kiểm kê từ chính ứng dụng ở thời điểm {today}.</div><div class="gold"></div></div><div class="meta">Luyện IELTS và SAT bằng tiếng Việt · band9-ielts.vercel.app</div></div>
<div class="{intro_cls}"><h2>Cách đọc tài liệu này</h2><div class="lead">{leadh}</div>{legend}<ol class="toc">{toc}</ol></div>
{open_wrap}{"".join(body)}{close_wrap}
</body></html>"""


def main():
    with_notes = "--notes" in sys.argv
    md = SRC.read_text(encoding="utf-8")
    title, lead, sections = parse(md)
    notes = json.loads(NOTES_SRC.read_text(encoding="utf-8")) if with_notes else None
    out_pdf, tmp = (NOTES_PDF, NOTES_TMP) if with_notes else (OUT_PDF, TMP)
    tmp.parent.mkdir(exist_ok=True)
    tmp.write_text(build_html(title, lead, sections, notes), encoding="utf-8")
    if out_pdf.exists():
        out_pdf.unlink()
    cmd = [CHROME, "--headless=new", "--disable-gpu", "--no-sandbox", "--no-pdf-header-footer", "--run-all-compositor-stages-before-draw",
           "--virtual-time-budget=20000", "--print-to-pdf=" + str(out_pdf), tmp.resolve().as_uri()]
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
    if not out_pdf.exists():
        print(r.stdout[-2000:], r.stderr[-2000:])
        sys.exit("Chrome không tạo được PDF")
    print(f"{out_pdf} ({out_pdf.stat().st_size // 1024} KB), {len(sections)} mảng" + (f", {len(notes)} ghi chú" if notes else ""))


if __name__ == "__main__":
    main()
