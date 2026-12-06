/**
 * Sinh đồng nghĩa / trái nghĩa / câu ví dụ cho các từ còn thiếu (xem fill-export.ts).
 *   node scripts/vocab/fill-gen.mjs <todo.json> <out.json> [--limit N] [--offset N]
 * Khuôn "AI sinh → luật máy kiểm → trượt thì sinh lại": mục nào qua luật mới được ghi vào out.json
 * (khoá = từ viết thường). Mỗi lô 20 từ, chạy nối tiếp, ghi sau mỗi lô.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..', '..');
const env = {};
for (const line of readFileSync(join(ROOT, '.env.local'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const args = process.argv.slice(2);
const todo = JSON.parse(readFileSync(args[0], 'utf8'));
const outPath = args[1];
const flag = (n, d) => { const i = args.indexOf(n); return i >= 0 ? Number(args[i + 1]) : d; };
const offset = flag('--offset', 0);
const limit = flag('--limit', todo.length);
const BATCH = 20;
const done = existsSync(outPath) ? JSON.parse(readFileSync(outPath, 'utf8')) : {};

// 19/11/2026: khoá Groq trong .env.local báo 401 và deepseek-v4-flash đã bị ngừng cấp; ai-box còn qwen3.8-flash (rẻ, giữ system).
const proxies = [
  { id: 'aibox', base: env.AI_SECONDARY_BASE_URL, key: env.AI_SECONDARY_API_KEY, model: process.env.FILL_MODEL ?? 'qwen3.8-flash' },
].filter((p) => p.base && p.key);
let pi = 0;

const SYSTEM = `You write vocabulary data for Vietnamese learners of IELTS/SAT. Reply with a JSON array only, no markdown.
For EVERY input item return {"word": same string, "synonyms": [...], "antonyms": [...], "example": "..."}.
Rules:
- synonyms: 1-4 REAL English words/phrases with the SAME part of speech and the SAME sense as the given Vietnamese meaning. Max 3 words each (idioms/phrasal verbs: max 4). Do not repeat the headword. If there is no true synonym return [] — never pad with loosely related words.
- antonyms: 0-2 real opposites with the same sense; [] when there is no natural opposite (most nouns). Never invent.
- example: ONE natural, original English sentence (8-18 words) that contains the headword exactly as written or a normal inflection of it, used in the given sense. No quotation from books or dictionaries. Only include "example" when the item has "needEx": true, otherwise use "".
- Items with "needSyn": false: return "synonyms": [] and "antonyms": [].`;

const stem = (w) => w.toLowerCase().replace(/\([^)]*\)/g, ' ').split(/[^a-z']+/).filter((t) => t.length >= 3);
function validate(item, src) {
  const errs = [];
  const norm = (s) => String(s).trim().toLowerCase();
  const multi = /\s/.test(src.word.trim()) || /phrasal|idiom|collocation|phrase/.test(src.pos);
  const maxW = multi ? 4 : 3;
  const syn = Array.isArray(item.synonyms) ? item.synonyms.map((s) => String(s).trim()) : null;
  const ant = Array.isArray(item.antonyms) ? item.antonyms.map((s) => String(s).trim()) : null;
  if (!syn || !ant) return ['thiếu mảng'];
  if (!src.needSyn) { /* bỏ qua phần đồng nghĩa */ } else {
    if (syn.length > 4) errs.push('syn>4');
    if (ant.length > 2) errs.push('ant>2');
    const all = [...syn, ...ant].map(norm);
    if (all.includes(norm(src.word))) errs.push('lặp từ gốc');
    if (new Set(all).size !== all.length) errs.push('trùng');
    for (const s of [...syn, ...ant]) {
      if (!s || s.split(/\s+/).length > maxW) errs.push(`"${s}" dài`);
      if (/[^A-Za-z' \-]/.test(s)) errs.push(`"${s}" ký tự lạ`);
      if (norm(s).includes(norm(src.word)) && norm(s) !== norm(src.word) && !multi) errs.push(`"${s}" chứa từ gốc`);
    }
  }
  if (src.needEx) {
    const ex = String(item.example ?? '').trim();
    const n = ex.split(/\s+/).length;
    if (n < 6 || n > 28) errs.push('ví dụ sai độ dài');
    if (/[À-ỹ]/.test(ex)) errs.push('ví dụ có tiếng Việt');
    if (!/[.?!]$/.test(ex)) errs.push('ví dụ cụt');
    const lower = ex.toLowerCase();
    const toks = stem(src.word);
    // mọi từ nội dung của cụm (trừ từ chức năng) phải xuất hiện, so theo gốc 4 ký tự
    const content = toks.filter((t) => !['the', 'and', 'for', 'one', "one's", 'out', 'off', 'sth', 'sb', 'its', 'with', 'into', 'over', 'not'].includes(t));
    const key = content.length ? content : toks;
    const hit = key.filter((t) => lower.includes(t.slice(0, Math.max(3, Math.min(5, t.length - 1))))).length;
    if (!key.length || hit < Math.ceil(key.length * (key.length > 2 ? 0.67 : 1))) errs.push('ví dụ thiếu từ cần học');
  }
  return errs;
}

async function ask(batch) {
  const user = JSON.stringify(batch.map((b) => ({ word: b.word, pos: b.pos, meaningVi: b.vi, needSyn: b.needSyn, needEx: b.needEx })));
  for (let attempt = 0; attempt < proxies.length * 2; attempt++) {
    const p = proxies[pi % proxies.length];
    try {
      const res = await fetch(`${p.base}/chat/completions`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${p.key}` },
        body: JSON.stringify({ model: p.model, temperature: 0.2, max_tokens: 14000, messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: user }] }),
      });
      if (res.status === 429 || res.status >= 500) { console.error(`  ${p.id} ${res.status} → đổi cửa`); pi++; continue; }
      const j = await res.json();
      let text = j.choices?.[0]?.message?.content ?? '';
      text = text.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
      const arr = JSON.parse(text.slice(text.indexOf('['), text.lastIndexOf(']') + 1));
      if (Array.isArray(arr)) return arr;
    } catch (e) { console.error(`  ${p.id} lỗi: ${String(e).slice(0, 80)}`); pi++; }
  }
  return [];
}

const slice = todo.slice(offset, offset + limit);
let ok = 0, bad = 0;
for (let i = 0; i < slice.length; i += BATCH) {
  let pending = slice.slice(i, i + BATCH).filter((s) => !done[s.word.toLowerCase()]);
  for (let round = 0; round < 3 && pending.length; round++) {
    const rows = await ask(pending);
    const by = new Map(rows.map((r) => [String(r.word ?? '').trim().toLowerCase(), r]));
    const next = [];
    for (const s of pending) {
      const r = by.get(s.word.toLowerCase());
      const errs = r ? validate(r, s) : ['không trả về'];
      if (errs.length) { next.push(s); if (round === 2) console.error(`  ✗ ${s.word}: ${errs.join('; ')}`); continue; }
      done[s.word.toLowerCase()] = {
        ...(s.needSyn ? { synonyms: r.synonyms.map((x) => x.trim()), antonyms: r.antonyms.map((x) => x.trim()) } : {}),
        ...(s.needEx ? { example: String(r.example).trim() } : {}),
      };
      ok++;
    }
    pending = next;
  }
  bad += pending.length;
  writeFileSync(outPath, JSON.stringify(done, null, 1));
  console.log(`lô ${offset + i}…: ok=${ok} trượt=${bad}`);
}
