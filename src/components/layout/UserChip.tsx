import { Avatar } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/Icon';
import { getProfile } from '@/features/profile/queries';

/** Signed-in user's name with a sign-out button (bottom of the sidebar). */
export async function UserChip() {
  const profile = await getProfile();
  const label = profile.name || profile.email || 'You';
  return (
    <div className="spread nowrap">
      <div className="user-chip">
        <Avatar text={label} />
        <span title={profile.email}>{label}</span>
      </div>
      <form action="/auth/signout" method="post">
        <button type="submit" className="ghost icon-btn" aria-label="Sign out" title="Sign out">
          <Icon name="logout" />
        </button>
      </form>
    </div>
  );
}
