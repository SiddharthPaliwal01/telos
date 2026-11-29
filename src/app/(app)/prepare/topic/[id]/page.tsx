import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { PageHead } from '@/components/ui/PageHead';
import { Skeleton } from '@/components/ui/Skeleton';
import { reveal } from '@/components/ui/reveal';
import { NoteCard } from '@/features/content/components/NoteCard';
import { QuestionPractice } from '@/features/content/components/QuestionPractice';
import { getTopicPage } from '@/features/content/queries';
import { trackLabel } from '@/features/tracks/labels';
import { RUN_MIGRATIONS_MESSAGE } from '@/lib/supabase/errors';

export const metadata: Metadata = { title: 'Topic' };

// `params` is a Promise in Next.js 16: the id is read inside Suspense, like other request data.
type Params = Promise<{ id: string }>;

export default function TopicPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Skeleton lines={8} />}>
      <Topic params={params} />
    </Suspense>
  );
}

async function Topic({ params }: { params: Params }) {
  const { id } = await params;
  const { topic, track, notes, questions, tableReady } = await getTopicPage(id);
  const eyebrow = [trackLabel(track), topic.section].filter(Boolean).join(' · ');

  return (
    <>
      <Link className="btn ghost small mb-sm" href={`/prepare?track=${track.slug}`}>
        <Icon name="back" /> Back to {track.kind === 'exam' ? 'syllabus' : 'skills'}
      </Link>
      <PageHead
        eyebrow={eyebrow}
        title={topic.name}
        description="Notes and practice questions for this topic. Every fact links to the source it came from."
      />

      {!tableReady ? (
        <EmptyState title="One database step left">{RUN_MIGRATIONS_MESSAGE}</EmptyState>
      ) : (
        <>
          <section {...reveal(1, 'stack')}>
            <h2 className="m-0">Notes</h2>
            {notes.length === 0 ? (
              <EmptyState title="No notes yet">
                Once your Claude is connected, ask it to research this topic. Its notes will appear
                here as drafts, with links to every source.
              </EmptyState>
            ) : (
              notes.map((note) => <NoteCard key={note.id} note={note} />)
            )}
          </section>

          <section {...reveal(2, 'mt-lg')}>
            <h2>Practice</h2>
            {questions.length === 0 ? (
              <EmptyState title="No questions yet">
                Practice questions for this topic will show up here.
              </EmptyState>
            ) : (
              <QuestionPractice questions={questions} />
            )}
          </section>
        </>
      )}
    </>
  );
}
