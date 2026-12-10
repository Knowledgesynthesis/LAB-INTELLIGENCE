import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { makeProblem, gymKinds } from '@/lib/gym';
import { mulberry32 } from '@/lib/math/rng';
import { lrNegative, lrPositive } from '@/lib/math/probability';
import { biovar } from './biovar';
import { cases } from './cases';
import { curriculum } from './curriculum';
import { glossary } from './glossary';
import { labs } from './labs';
import { orderItems } from './orders';
import { detectiveCases, errorPatterns, patternById } from './preanalytic';
import { questions, questionsForLesson } from './questions';
import { sources, sourceHref } from './sources';
import { testLibrary } from './tests';

const lessonIds = new Set(curriculum.lessons.map((l) => l.id));
const isSource = (id: string) => Object.prototype.hasOwnProperty.call(sources, id);
const srcDir = join(__dirname, '..');

describe('sources', () => {
  it('every source has a citation and a working identifier or is a book', () => {
    for (const [id, s] of Object.entries(sources)) {
      expect(s.citation.length, id).toBeGreaterThan(20);
      if (s.pmid) expect(s.pmid, id).toMatch(/^\d{6,9}$/);
      if (s.doi) expect(s.doi, id).toMatch(/^10\.\d{4,9}\//);
      if (id !== 'osheroff2012') expect(sourceHref(s), id).toBeTruthy();
    }
  });
  it('every cited source id in the codebase exists', () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (/\.tsx?$/.test(e.name) && !e.name.endsWith('.test.ts')) files.push(p);
      }
    };
    walk(srcDir);
    const missing: string[] = [];
    for (const f of files) {
      const text = readFileSync(f, 'utf8');
      for (const m of text.matchAll(/<Cite ids=(?:"([^"]+)"|\{\[([^\]]+)\]\})/g)) {
        const ids = m[1] ? [m[1]] : m[2].split(',').map((s) => s.trim().replace(/^'|'$/g, ''));
        for (const id of ids) if (!isSource(id)) missing.push(`${f}: ${id}`);
      }
    }
    expect(missing).toEqual([]);
  });
});

describe('curriculum and registries', () => {
  it('lesson and lab registries match the curriculum', () => {
    const lessonFiles = readdirSync(join(srcDir, 'lessons'))
      .filter((f) => f.endsWith('.tsx'))
      .map((f) => f.replace('.tsx', ''));
    expect(new Set(lessonFiles)).toEqual(lessonIds);
    const registry = readFileSync(join(srcDir, 'lessons/index.ts'), 'utf8');
    for (const id of lessonIds) expect(registry, id).toContain(`import('./${id}')`);
    const labRegistry = readFileSync(join(srcDir, 'labs/index.ts'), 'utf8');
    for (const lab of labs) expect(labRegistry, lab.id).toMatch(new RegExp(`['\\s]${lab.id}'?:`));
  });
  it('lessons link to existing labs and labs to existing lessons', () => {
    const labIds = new Set(labs.map((l) => l.id));
    for (const l of curriculum.lessons) {
      for (const lab of l.labs) expect(labIds.has(lab), `${l.id} → ${lab}`).toBe(true);
      expect(curriculum.units.some((u) => u.id === l.unit)).toBe(true);
    }
    for (const lab of labs) expect(lessonIds.has(lab.lesson), lab.id).toBe(true);
  });
});

describe('question bank', () => {
  it('has unique ids, valid lessons and sources', () => {
    const ids = questions.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const q of questions) {
      expect(lessonIds.has(q.lesson), q.id).toBe(true);
      expect(q.explanation.length, q.id).toBeGreaterThan(30);
      for (const s of q.sources ?? []) expect(isSource(s), `${q.id}: ${s}`).toBe(true);
    }
  });
  it('multiple-choice answers are valid and options distinct', () => {
    for (const q of questions) {
      if (q.kind !== 'mcq') continue;
      expect(q.options.length, q.id).toBeGreaterThanOrEqual(3);
      expect(new Set(q.options).size, q.id).toBe(q.options.length);
      expect(q.answer, q.id).toBeGreaterThanOrEqual(0);
      expect(q.answer, q.id).toBeLessThan(q.options.length);
    }
  });
  it('the correct option is not given away by its length', () => {
    // Test-wise learners pick the longest option; keep answers within 25% of the longest distractor,
    // and the answer the longest option no more often than in about two questions in five.
    const mcqs = questions.filter((q) => q.kind === 'mcq');
    let longest = 0;
    for (const q of mcqs) {
      const others = q.options.filter((_, i) => i !== q.answer).map((o) => o.length);
      expect(q.options[q.answer].length / Math.max(...others), q.id).toBeLessThanOrEqual(1.25);
      if (q.options[q.answer].length > Math.max(...others)) longest++;
    }
    expect(longest / mcqs.length).toBeLessThanOrEqual(0.4);
  });
  it('numeric answers match a first-principles recomputation', () => {
    for (const q of questions) {
      if (q.kind !== 'numeric') continue;
      expect(q.tolerance, q.id).toBeGreaterThan(0);
      if (q.compute) expect(Math.abs(q.compute() - q.answer), q.id).toBeLessThanOrEqual(q.tolerance / 2);
    }
  });
  it('every lesson has at least four questions, and every inline check exists in its lesson', () => {
    for (const l of curriculum.lessons) expect(questionsForLesson(l.id).length, l.id).toBeGreaterThanOrEqual(4);
    for (const id of lessonIds) {
      const text = readFileSync(join(srcDir, 'lessons', `${id}.tsx`), 'utf8');
      const checks = [...text.matchAll(/<Check id="([^"]+)"/g)].map((m) => m[1]);
      expect(checks.length, id).toBeGreaterThanOrEqual(3);
      for (const c of checks) {
        const q = questions.find((x) => x.id === c);
        expect(q, `${id}: ${c}`).toBeDefined();
        expect(q?.lesson, c).toBe(id);
      }
    }
  });
});

describe('cases', () => {
  it('are well-formed graphs: all targets exist, every node is reachable, every path ends in a debrief', () => {
    for (const c of cases) {
      expect(c.nodes[c.start], c.id).toBeDefined();
      for (const s of c.sources) expect(isSource(s), `${c.id}: ${s}`).toBe(true);
      for (const l of c.lessons) expect(lessonIds.has(l), `${c.id}: ${l}`).toBe(true);
      const seen = new Set<string>();
      const visit = (id: string, stack: string[]) => {
        expect(stack.includes(id), `${c.id}: cycle at ${id}`).toBe(false);
        seen.add(id);
        const n = c.nodes[id];
        expect(n, `${c.id}: missing ${id}`).toBeDefined();
        if (!n.options || n.options.length === 0) {
          expect(n.teaching?.length ?? 0, `${c.id}: end node ${id} needs teaching`).toBeGreaterThan(0);
          return;
        }
        expect(n.question, `${c.id}/${id}`).toBeTruthy();
        expect(n.options.some((o) => o.verdict === 'best'), `${c.id}/${id} needs a best option`).toBe(true);
        const best = n.options.find((o) => o.verdict === 'best')!;
        const rest = n.options.filter((o) => o !== best).map((o) => o.label.length);
        expect(best.label.length / Math.max(...rest), `${c.id}/${id}: best option stands out by length`).toBeLessThanOrEqual(1.25);
        for (const o of n.options) {
          expect(o.feedback.length, `${c.id}/${id}`).toBeGreaterThan(15);
          visit(o.next, [...stack, id]);
        }
      };
      visit(c.start, []);
      expect([...seen].sort(), `${c.id}: unreachable nodes`).toEqual(Object.keys(c.nodes).sort());
      for (const n of Object.values(c.nodes)) {
        if (n.probability) {
          expect(n.probability.now).toBeGreaterThan(0);
          expect(n.probability.now).toBeLessThan(1);
        }
      }
    }
  });
});

describe('reference data', () => {
  it('test library values are plausible', () => {
    for (const t of testLibrary) {
      expect(t.sensitivity).toBeGreaterThan(0.4);
      expect(t.sensitivity).toBeLessThan(1);
      expect(t.specificity).toBeGreaterThan(0.1);
      expect(t.specificity).toBeLessThan(1);
      expect(lrPositive(t.sensitivity, t.specificity), t.id).toBeGreaterThan(1);
      expect(lrNegative(t.sensitivity, t.specificity), t.id).toBeLessThan(1);
      expect(isSource(t.source), t.id).toBe(true);
    }
  });
  it('D-dimer specificity reproduces the published LR− of 0.13', () => {
    const d = testLibrary.find((t) => t.id === 'ddimer')!;
    expect(lrNegative(d.sensitivity, d.specificity)).toBeCloseTo(0.13, 2);
  });
  it('glossary, biological variation, orders and pre-analytic data are consistent', () => {
    expect(new Set(glossary.map((g) => g.term)).size).toBe(glossary.length);
    for (const g of glossary) if (g.lesson) expect(lessonIds.has(g.lesson), g.term).toBe(true);
    for (const b of biovar) {
      expect(b.cvi).toBeGreaterThan(0);
      expect(b.cvg).toBeGreaterThan(0);
    }
    for (const o of orderItems) for (const s of o.sources) expect(isSource(s), o.id).toBe(true);
    for (const p of errorPatterns) for (const s of p.sources) expect(isSource(s), p.id).toBe(true);
    for (const d of detectiveCases) {
      expect(d.options).toContain(d.answer);
      expect(patternById(d.answer), d.id).toBeDefined();
      for (const o of d.options) expect(o === 'real' || Boolean(patternById(o)), `${d.id}: ${o}`).toBe(true);
    }
  });
});

describe('calculation gym', () => {
  it('generates finite, gradeable problems of every kind', () => {
    const rand = mulberry32(42);
    for (let i = 0; i < 400; i++) {
      for (const kind of gymKinds) {
        const p = makeProblem(rand, kind);
        expect(Number.isFinite(p.answer), kind).toBe(true);
        expect(p.tolerance, kind).toBeGreaterThan(0);
        expect(p.solution.length, kind).toBeGreaterThan(0);
        expect(p.prompt).not.toMatch(/NaN|undefined/);
        for (const s of p.solution) expect(s).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
  });
});
