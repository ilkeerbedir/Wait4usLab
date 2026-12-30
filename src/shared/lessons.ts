import type { LessonPart } from './types'

/** A file with lesson parts: "# title", then "> subtopic | subtopic", then the text. */
export const parseParts = (text: string): LessonPart[] => text.replace(/\r/g, '').split(/^# (?=.*\n> )/m).filter(p => p.trim()).map(p => {
  const [title, covers, ...body] = p.split('\n')
  return { title: title.trim(), covers: covers.slice(1).split('|').map(c => c.trim()).filter(Boolean), body: body.join('\n').trim() }
})
