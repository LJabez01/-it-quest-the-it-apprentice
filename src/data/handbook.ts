// Lesson Hub / Handbook index: lesson study notes + standalone handbook topics.
import type { Block, HandbookTopic, LessonNotes, WorldId } from '../types';
import { NOTES_P1, TOPICS_P1 } from './handbook/phase1';
import { NOTES_P2, TOPICS_P2 } from './handbook/phase2';
import { NOTES_P3, TOPICS_P3 } from './handbook/phase3';
import { NOTES_P4, TOPICS_P4 } from './handbook/phase4';
import { NOTES_P5, TOPICS_P5 } from './handbook/phase5';
import { NOTES_P6, TOPICS_P6 } from './handbook/phase6';
import { NOTES_P7, TOPICS_P7 } from './handbook/phase7';

export const LESSON_NOTES: Record<string, LessonNotes> = { ...NOTES_P1, ...NOTES_P2, ...NOTES_P3, ...NOTES_P4, ...NOTES_P5, ...NOTES_P6, ...NOTES_P7 };
export const TOPICS: HandbookTopic[] = [...TOPICS_P1, ...TOPICS_P2, ...TOPICS_P3, ...TOPICS_P4, ...TOPICS_P5, ...TOPICS_P6, ...TOPICS_P7];

export function notesFor(lessonId: string): LessonNotes | undefined {
  return LESSON_NOTES[lessonId];
}
export function topicsOf(w: WorldId): HandbookTopic[] {
  return TOPICS.filter((t) => t.worldId === w);
}
export function getTopic(id: string): HandbookTopic | undefined {
  return TOPICS.find((t) => t.id === id);
}

/** Plain text of blocks, used by the Lesson Hub search. */
export function blocksText(blocks: Block[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case 'p':
        case 'h':
        case 'tip':
          return b.text;
        case 'term':
          return `${b.term} ${b.def}`;
        case 'list':
          return b.items.join(' ');
        case 'code':
          return b.code;
        case 'compare':
          return [b.left.title, ...b.left.items, b.right.title, ...b.right.items].join(' ');
        case 'table':
          return [...b.headers, ...b.rows.flat()].join(' ');
        case 'quote':
          return `${b.who} ${b.text}`;
      }
    })
    .join(' ');
}
