import { CheckCircle2, CircleHelp, Code2, Target } from 'lucide-react';
import { useState } from 'react';
import type { Lesson } from '../types';
import { SimulatorPanel } from './SimulatorPanel';
import { Quiz } from './Quiz';
import { ExecutionModelDiagram } from './ExecutionModelDiagram';
import { SourceLinks } from './SourceLinks';

interface LessonContentProps {
  lesson: Lesson;
  completed?: boolean;
  onComplete?: () => void;
  answeredQuestionIds?: string[];
  onQuestionAnswered?: (questionId: string) => void;
}

export function LessonContent({ lesson, completed = false, onComplete, answeredQuestionIds = [], onQuestionAnswered = () => undefined }: LessonContentProps) {
  const [highlightedCode, setHighlightedCode] = useState<string>();
  return (
    <article className="lesson-page" aria-labelledby="lesson-title">
      <div className="course-meta"><span className="eyebrow-dot" />{lesson.eyebrow}<span className="meta-separator">/</span>CUDA 入门路径</div>
      <h1 id="lesson-title">{lesson.title}</h1>
      <p className="hero-intro">{lesson.summary}</p>

      <section className="objectives-card" aria-labelledby="objectives-title">
        <div className="objectives-icon"><Target size={17} /></div>
        <div>
          <h2 id="objectives-title">本课目标</h2>
          <ul>{lesson.objectives.map((objective) => <li key={objective}>{objective}</li>)}</ul>
        </div>
      </section>

      {lesson.id === 'model' && <ExecutionModelDiagram />}

      {lesson.simulator && <SimulatorPanel lesson={lesson} onHighlightChange={setHighlightedCode} />}

      <div className="lesson-sections">
        {lesson.sections.map((section, sectionIndex) => (
          <section className="lesson-section" key={section.heading} aria-labelledby={`section-${sectionIndex}`}>
            <div className="lesson-section-heading">
              <span className="section-number">{String(sectionIndex + 1).padStart(2, '0')}</span>
              <h2 id={`section-${sectionIndex}`}>{section.heading}</h2>
            </div>
            <div className="lesson-section-body">
              {section.body.map((paragraph) => <p key={paragraph}>{paragraph.split(/(`[^`]+`)/g).map((part, index) => part.startsWith('`') && part.endsWith('`') ? <code key={`${part}-${index}`}>{part.slice(1, -1)}</code> : part)}</p>)}
            </div>
            {section.code && (
              <div className="code-card">
                <div className="code-card-header"><span className="code-title"><Code2 size={14} />教学节选</span><span className="code-language">CUDA C++</span></div>
                <ol className="code-lines">
                  {section.code.map((line, lineIndex) => (
                    <li className={`${line.explanation ? 'explained' : ''}${line.highlight === highlightedCode ? ' simulator-highlight' : ''}`} key={`${lineIndex}-${line.text}`}>
                      <span className="line-number" aria-hidden="true">{lineIndex + 1}</span>
                      <code>{line.text || ' '}</code>
                      {line.explanation && <span className="line-explanation">{line.explanation}</span>}
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {section.callout && <p className="lesson-callout"><CircleHelp size={15} />{section.callout}</p>}
          </section>
        ))}
      </div>

      <SourceLinks links={lesson.sources} />

      <Quiz questions={lesson.quiz} answeredQuestionIds={answeredQuestionIds} onAnswered={onQuestionAnswered} />

      {onComplete && <div className="lesson-complete-row">
        <div><span className="completion-label">完成本课</span><span className="completion-detail">复习要点后，用检查题确认理解。</span></div>
        <button className={`complete-button${completed ? ' is-complete' : ''}`} onClick={onComplete} type="button" disabled={!onComplete}>
          <CheckCircle2 size={16} />{completed ? '已完成' : '完成课程'}
        </button>
      </div>}
    </article>
  );
}
