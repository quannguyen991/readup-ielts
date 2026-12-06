/**
 * Dựng đề tuần (10 câu) từ mã tuần. TÁCH KHỎI challenge.ts vì file đó được kéo vào lúc khởi
 * động (qua kho đồng bộ), còn bộ sinh toán và kho SAT Verbal thì nặng: chỉ màn Đề tuần cần.
 */
import { SAT_RW_QUESTIONS, type SatRwQuestion } from '@/data/sat-rw-repository';
import { MATH_SKILL_DOMAIN, type MathDomain, type MathItem, type MathSkill } from '@/lib/math/types';
import { generateMathSet } from '@/services/math/generator';
import { seededRng, shuffled } from '@/services/vocab/topic-study';

export type WeeklyItem =
  | { kind: 'math'; id: string; item: MathItem }
  | { kind: 'verbal'; id: string; question: SatRwQuestion };

const MATH_DOMAINS: MathDomain[] = ['algebra', 'advanced_math', 'problem_solving_data', 'geometry_trig'];
const VERBAL_DOMAINS = ['Information and Ideas', 'Craft and Structure', 'Expression of Ideas', 'Standard English Conventions'];

export function buildWeeklyChallenge(id: string): WeeklyItem[] {
  const rand = seededRng(hash(id));
  const skillsOf = (d: MathDomain) => (Object.keys(MATH_SKILL_DOMAIN) as MathSkill[]).filter((s) => MATH_SKILL_DOMAIN[s] === d);
  // Bốn mảng Math mỗi mảng một câu, câu thứ năm lấy thêm ở Advanced Math (mảng nặng nhất đề thật).
  const mathSkills = [...MATH_DOMAINS, 'advanced_math' as MathDomain].map((d) => shuffled(skillsOf(d), rand)[0]!);
  const math: WeeklyItem[] = mathSkills.map((skill, i) => {
    const [item] = generateMathSet({ skills: [skill], count: 1, seed: `weekly:${id}:m${i}` });
    return { kind: 'math', id: `m${i}`, item: item! };
  });
  const used = new Set<string>();
  const verbal: WeeklyItem[] = [...VERBAL_DOMAINS, 'Expression of Ideas'].map((domain, i) => {
    const pool = shuffled(
      SAT_RW_QUESTIONS.filter((q) => q.domain === domain && !used.has(q.id)),
      rand,
    );
    const q = pool[0] ?? SAT_RW_QUESTIONS.find((x) => !used.has(x.id))!;
    used.add(q.id);
    return { kind: 'verbal', id: `v${i}`, question: q };
  });
  // Xen kẽ Math / Verbal.
  return math.flatMap((m, i) => [m, verbal[i]!]);
}

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
