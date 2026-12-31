export type SimulatorKind = 'vector' | 'memory' | 'matrix' | 'reduction' | 'transpose';

export interface CodeLine {
  text: string;
  explanation?: string;
  highlight?: string;
}

export interface LessonSection {
  heading: string;
  body: string[];
  code?: CodeLine[];
  callout?: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface SourceLink {
  label: string;
  url: string;
}

export interface Lesson {
  id: string;
  title: string;
  eyebrow: string;
  summary: string;
  objectives: string[];
  sections: LessonSection[];
  simulator?: SimulatorKind;
  simulationNotice?: string;
  quiz: QuizQuestion[];
  sources: SourceLink[];
}
