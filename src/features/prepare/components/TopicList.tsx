'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { useAction } from '@/hooks/use-action';
import type { TopicStatus } from '@/types';
import { setTopicStatus } from '../actions';
import type { SyllabusSection } from '../syllabus';

const STATUS_BUTTONS: [TopicStatus, string][] = [
  ['not_started', 'To do'],
  ['learning', 'Learning'],
  ['done', 'Done'],
];

type Props = {
  sections: SyllabusSection[];
  initialStatus: Record<string, TopicStatus>;
  /** topic id → how many notes and questions are saved for it */
  contentCounts: Record<string, number>;
};

/** The syllabus with To do / Learning / Done buttons on every topic. Names open the topic. */
export function TopicList({ sections, initialStatus, contentCounts }: Props) {
  const [status, setStatus] = useState(initialStatus);
  const { run } = useAction();
  const toast = useToast();

  // Update the screen straight away, then save; put the old value back if saving fails.
  function change(topicId: string, next: TopicStatus) {
    const previous = status[topicId] ?? 'not_started';
    setStatus((current) => ({ ...current, [topicId]: next }));
    run(async () => {
      const result = await setTopicStatus(topicId, next);
      if (result.error) {
        setStatus((current) => ({ ...current, [topicId]: previous }));
        toast(`Couldn't save: ${result.error}`);
      }
    });
  }

  return (
    <>
      {sections.map((section) => {
        const done = section.topics.filter((topic) => status[topic.id] === 'done').length;
        const percent = section.topics.length ? (done / section.topics.length) * 100 : 0;
        return (
          <div key={section.id}>
            <div className="section-head">
              <h3>{section.name}</h3>
              <span className="row small muted gap-sm">
                {done}/{section.topics.length}
                <span className="bar">
                  <span style={{ width: `${percent}%` }} />
                </span>
              </span>
            </div>

            {section.topics.map((topic) => {
              const current = status[topic.id] ?? 'not_started';
              return (
                <div key={topic.id} className={`topic-row ${current === 'done' ? 'done' : ''}`}>
                  <Link className="name" href={`/prepare/topic/${topic.id}`}>
                    {topic.name}
                    {contentCounts[topic.id] > 0 && (
                      <span className="badge info">{contentCounts[topic.id]}</span>
                    )}
                  </Link>
                  <span className="tri" role="group" aria-label={`Progress for ${topic.name}`}>
                    {STATUS_BUTTONS.map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        className={value === 'done' ? 'done' : ''}
                        aria-pressed={current === value}
                        onClick={() => change(topic.id, value)}
                      >
                        {label}
                      </button>
                    ))}
                  </span>
                </div>
              );
            })}
          </div>
        );
      })}
    </>
  );
}
