import { useEffect, useState } from 'react';
import { Check, CircleHelp, RotateCcw, X } from 'lucide-react';
import type { QuizQuestion } from '../types';

interface QuizProps {
  questions: QuizQuestion[];
  answeredQuestionIds: string[];
  onAnswered: (questionId: string) => void;
}

export function Quiz({ questions, answeredQuestionIds, onAnswered }: QuizProps) {
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState<string[]>(answeredQuestionIds);

  useEffect(() => { setSubmitted(answeredQuestionIds); }, [answeredQuestionIds]);

  const submit = (question: QuizQuestion) => {
    if (selected[question.id] === undefined || submitted.includes(question.id)) return;
    setSubmitted((ids) => [...ids, question.id]);
    onAnswered(question.id);
  };

  const retry = (questionId: string) => {
    setSubmitted((ids) => ids.filter((id) => id !== questionId));
    setSelected((answers) => {
      const next = { ...answers };
      delete next[questionId];
      return next;
    });
  };

  if (!questions.length) return null;

  return (
    <section className="quiz-section" aria-labelledby="quiz-title">
      <div className="quiz-heading"><span className="quiz-icon"><CircleHelp size={16} /></span><div><span className="section-kicker">CHECKPOINT</span><h2 id="quiz-title">检查理解</h2></div><span className="quiz-count">{questions.length} 题</span></div>
      {questions.map((question, index) => {
        const isSubmitted = submitted.includes(question.id);
        const isRestored = answeredQuestionIds.includes(question.id) && selected[question.id] === undefined;
        const isCorrect = isSubmitted && !isRestored && selected[question.id] === question.answer;
        return (
          <fieldset className={`quiz-question${isSubmitted ? ' submitted' : ''}`} key={question.id}>
            <legend><span>{String(index + 1).padStart(2, '0')}</span>{question.prompt}</legend>
            <div className="quiz-options">
              {question.options.map((option, optionIndex) => (
                <label className={`quiz-option${selected[question.id] === optionIndex ? ' selected' : ''}${isSubmitted && optionIndex === question.answer ? ' correct-option' : ''}`} key={option}>
                  <input type="radio" name={question.id} value={optionIndex} checked={selected[question.id] === optionIndex} onChange={() => setSelected((answers) => ({ ...answers, [question.id]: optionIndex }))} disabled={isSubmitted} />
                  <span className="option-marker" aria-hidden="true">{String.fromCharCode(65 + optionIndex)}</span>
                  <span>{option}</span>
                  {isSubmitted && optionIndex === question.answer && <Check size={14} aria-label="正确答案" />}
                </label>
              ))}
            </div>
            {isSubmitted ? (
              <div className={`quiz-feedback${isCorrect ? ' correct' : ' incorrect'}`} role="status">
                <span className="feedback-icon">{isCorrect ? <Check size={14} /> : <X size={14} />}</span>
                <div><strong>{isRestored ? '已回答 · 参考答案' : isCorrect ? '答案正确' : '答案不正确'}</strong><p>{question.explanation}</p></div>
                <button className="retry-button" onClick={() => retry(question.id)} type="button"><RotateCcw size={12} />再答一次</button>
              </div>
            ) : (
              <button className="quiz-submit" onClick={() => submit(question)} disabled={selected[question.id] === undefined} type="button">提交答案</button>
            )}
          </fieldset>
        );
      })}
    </section>
  );
}
