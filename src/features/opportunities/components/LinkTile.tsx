import { Avatar } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/Icon';

/** A card-style external link with an avatar, title and one-line note. */
export function LinkTile({
  href,
  title,
  note,
  seed,
}: {
  href: string;
  title: string;
  note?: string | null;
  seed?: string;
}) {
  return (
    <a className="link-tile" href={href} target="_blank" rel="noopener">
      <Avatar text={title} seed={seed} />
      <span>
        <strong>{title}</strong>
        {note && <span className="note">{note}</span>}
      </span>
      <Icon name="arrow" className="go" />
    </a>
  );
}
