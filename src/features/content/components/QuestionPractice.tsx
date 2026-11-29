'use client';

import { useState } from 'react';
import type { ContentUnit } from '@/types';
import { ContentControls } from './ContentControls';
import { ContentStatusBadge } from './ContentStatusBadge';
import { SourceList } from './SourceList';

type Question = Extract<ContentUnit, { type: 'mcq' }>;

const LETTERS = ['A', 'B', 'C', 'D'];

/**
 * Practice mode: pick an option, then see if it was right, why, and where it comes from.
 * Answers live only in this component's state, so a page refresh starts a fresh attempt.
 */
export function QuestionPractice({ questions }: { questions: Question[] }) {
  // question id → the option index you picked
  const [picked, setPicked] = useState<Record<string, number>>({});
  const answered = questions.filter((q) => picked[q.id] !== undefined);
  const correct = answered.filter((q) => picked[q.id] === q.body.answer).length;

  return (
    <>
      <div className="row gap-sm mb-md">
        <span className="small muted">
          {answered.length} of {questions.length} answered · {correct} correct
        </span>
        {answered.length > 0 && (
          <button type="button" className="small ghost push-left" onClick={() => setPicked({})}>
            Start again
          </button>
        )}
      </div>

      <ol className="mcq-list">
        {questions.map((question) => {
          const choice = picked[question.id];
          const done = choice !== undefined;
          return (
            <li key={question.id} className="card">
              <div className="card-head">
                <p className="mcq-question">{question.body.question}</p>
                <ContentStatusBadge status={question.status} />
              </div>

              <div className="mcq-options" role="group" aria-label="Options">
                {question.body.options.map((option, index) => {
                  const state = !done
                    ? ''
                    : index === question.body.answer
                      ? 'correct'
                      : index === choice
                        ? 'wrong'
                        : '';
                  return (
                    <button
                      key={index}
                      type="button"
                      className={`mcq-option ${state}`}
                      disabled={done}
                      aria-pressed={choice === index}
                      onClick={() => setPicked({ ...picked, [question.id]: index })}
                    >
                      <span className="mono">{LETTERS[index]}</span> {option}
                    </button>
                  );
                })}
              </div>

              {done && (
                <div className="mcq-result">
                  <p>
                    <strong>
                      {choice === question.body.answer
                        ? 'Correct.'
                        : `Answer: ${LETTERS[question.body.answer]}.`}
                    </strong>{' '}
                    {question.body.explanation}
                  </p>
                  <SourceList sources={question.sources} />
                  <ContentControls unit={question} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
