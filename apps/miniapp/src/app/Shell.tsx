import { useState, type ReactNode } from 'react';
import { Coins, Gift, Rocket, Trophy, Users, type LucideIcon } from 'lucide-react';
import { TapScreen } from '@/features/tap/TapScreen';
import { BoostsScreen } from '@/features/boosts/BoostsScreen';
import { EarnScreen } from '@/features/earn/EarnScreen';
import { FriendsScreen } from '@/features/friends/FriendsScreen';
import { LeaderboardScreen } from '@/features/leaderboard/LeaderboardScreen';
import { ProfileScreen } from '@/features/profile/ProfileScreen';
import { StoreScreen } from '@/features/store/StoreScreen';
import { OfflineModal } from '@/shared/ui/OfflineModal';
import { TopBar } from '@/shared/ui/TopBar';

type Tab = 'tap' | 'boosts' | 'earn' | 'friends' | 'rank';

const TABS: { id: Tab; icon: LucideIcon; label: string }[] = [
  { id: 'tap', icon: Coins, label: 'Tap' },
  { id: 'boosts', icon: Rocket, label: 'Boost' },
  { id: 'earn', icon: Gift, label: 'Earn' },
  { id: 'friends', icon: Users, label: 'Friends' },
  { id: 'rank', icon: Trophy, label: 'Rank' },
];

export function Shell() {
  const [tab, setTab] = useState<Tab>('tap');
  const [profileOpen, setProfileOpen] = useState(false);
  const [storeOpen, setStoreOpen] = useState(false);

  const screens: Record<Tab, ReactNode> = {
    tap: <TapScreen />,
    boosts: <BoostsScreen />,
    earn: <EarnScreen />,
    friends: <FriendsScreen />,
    rank: <LeaderboardScreen />,
  };

  return (
    <div className="flex min-h-svh flex-col">
      <OfflineModal />
      <TopBar onProfile={() => setProfileOpen(true)} onShop={() => setStoreOpen(true)} />
      <main className="flex flex-1 flex-col overflow-y-auto">{screens[tab]}</main>
      <nav
        className="sticky bottom-0 grid grid-cols-5 border-t bg-background/90 px-1 pt-1 backdrop-blur"
        style={{ paddingBottom: 'max(0.25rem, env(safe-area-inset-bottom))' }}
      >
        {TABS.map(({ id, icon: Icon, label }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className="flex flex-col items-center gap-1 py-1.5"
            >
              <span
                className={`grid h-8 w-14 place-items-center rounded-full transition-colors ${
                  active ? 'bg-amber-400/15 text-brand' : 'text-muted-foreground'
                }`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span
                className={`text-[11px] font-medium ${active ? 'text-brand' : 'text-muted-foreground'}`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </nav>

      {profileOpen && <ProfileScreen onClose={() => setProfileOpen(false)} />}
      {storeOpen && <StoreScreen onClose={() => setStoreOpen(false)} />}
    </div>
  );
}
