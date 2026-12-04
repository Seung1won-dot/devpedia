import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'
import { z } from 'zod'
import type { Curriculum } from '../../src/types'
import { ID_RE } from './schema'
import type { Issue } from './validate'

export const CURRICULUM_FILE = 'taxonomy/curriculum.yml'
/** 한 단원에 카드가 너무 많으면 한 번에 읽기 어렵다 */
export const UNIT_MAX_TERMS = 12

const year = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)])
const text = z.string().trim().min(1)

const schema = z
  .object({
    years: z.array(z.object({ year, title: text, summary: text }).strict()),
    courses: z.array(
      z
        .object({
          id: z.string().regex(ID_RE),
          year,
          track: z.enum(['foundation', 'core', 'elective']),
          name: text,
          aka: z.array(text).default([]),
          summary: text,
          why: text,
          prereq: z.array(z.string()).default([]),
          units: z.array(z.object({ title: text, goal: text, terms: z.array(z.string()).min(1) }).strict()).min(1),
        })
        .strict(),
    ),
    prep: z
      .array(
        z
          .object({
            id: z.string().regex(ID_RE),
            year,
            slot: z.enum(['before', 'summer']),
            when: text,
            title: text,
            summary: text,
            items: z
              .array(z.object({ title: text, detail: text, courses: z.array(z.string()).default([]), terms: z.array(z.string()).default([]) }).strict())
              .min(1),
            skip: text.optional(),
          })
          .strict(),
      )
      .default([]),
  })
  .strict()

export interface CurriculumResult {
  curriculum: Curriculum | null
  issues: Issue[]
}

/** YAML 문자열을 읽고 형식·참조를 검사한다. 없는 카드 id·없는 선수 과목·중복은 error. */
export function validateCurriculum(source: string, termIds: ReadonlySet<string>): CurriculumResult {
  const issues: Issue[] = []
  const err = (message: string, id?: string) => issues.push({ level: 'error', file: CURRICULUM_FILE, id, message })
  const warn = (message: string, id?: string) => issues.push({ level: 'warn', file: CURRICULUM_FILE, id, message })

  let raw: unknown
  try {
    raw = parse(source)
  } catch (e) {
    err(`YAML 을 읽을 수 없음: ${e instanceof Error ? e.message : String(e)}`)
    return { curriculum: null, issues }
  }
  const parsed = schema.safeParse(raw)
  if (!parsed.success) {
    for (const i of parsed.error.issues) err(`${i.path.join('.')}: ${i.message}`)
    return { curriculum: null, issues }
  }
  const cur = parsed.data as Curriculum

  const years = new Set<number>()
  for (const y of cur.years) {
    if (years.has(y.year)) err(`years 에 ${y.year}학년이 두 번 나옴`)
    years.add(y.year)
  }

  const byId = new Map(cur.courses.map((c) => [c.id, c]))
  const seenCourse = new Set<string>()
  for (const c of cur.courses) {
    if (seenCourse.has(c.id)) err('과목 id 중복', c.id)
    seenCourse.add(c.id)
    if (!years.has(c.year)) err(`years 에 ${c.year}학년 설명이 없음`, c.id)

    for (const p of c.prereq) {
      const pre = byId.get(p)
      if (p === c.id) err('자기 자신을 선수 과목으로 적음', c.id)
      else if (!pre) err(`선수 과목 "${p}" 이 없음`, c.id)
      else if (pre.year > c.year) err(`선수 과목 "${p}"(${pre.year}학년)이 더 높은 학년에 있음`, c.id)
    }

    const inCourse = new Set<string>()
    for (const u of c.units) {
      if (u.terms.length > UNIT_MAX_TERMS) warn(`단원 "${u.title}" 의 카드가 ${UNIT_MAX_TERMS}장을 넘음 (${u.terms.length}장)`, c.id)
      for (const t of u.terms) {
        if (!termIds.has(t)) err(`단원 "${u.title}" 의 카드 "${t}" 가 없음`, c.id)
        if (inCourse.has(t)) err(`카드 "${t}" 가 한 과목 안에 두 번 나옴`, c.id)
        inCourse.add(t)
      }
    }
  }

  const seenStage = new Set<string>()
  const seenSlot = new Set<string>()
  for (const s of cur.prep ?? []) {
    if (seenStage.has(s.id)) err('준비 단계 id 중복', s.id)
    seenStage.add(s.id)
    const slot = `${s.year}-${s.slot}`
    if (seenSlot.has(slot)) err(`${s.year}학년 ${s.slot} 준비 단계가 두 번 나옴`, s.id)
    seenSlot.add(slot)
    if (!years.has(s.year)) err(`years 에 ${s.year}학년 설명이 없음`, s.id)
    for (const item of s.items) {
      for (const c of item.courses) if (!byId.has(c)) err(`준비 항목 "${item.title}" 의 과목 "${c}" 이 없음`, s.id)
      for (const t of item.terms) if (!termIds.has(t)) err(`준비 항목 "${item.title}" 의 카드 "${t}" 가 없음`, s.id)
    }
  }
  return { curriculum: issues.some((i) => i.level === 'error') ? null : cur, issues }
}

/** taxonomy/curriculum.yml 을 읽어 검사한다. 파일이 없으면 로드맵 없이 진행(빈 결과). */
export function loadCurriculum(root: string, termIds: ReadonlySet<string>): CurriculumResult {
  const file = join(root, CURRICULUM_FILE)
  if (!existsSync(file)) return { curriculum: null, issues: [] }
  return validateCurriculum(readFileSync(file, 'utf8'), termIds)
}
