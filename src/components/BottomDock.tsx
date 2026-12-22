import { useEffect, useState } from 'react';
import { BarChart3, Trophy, Volume2, VolumeX } from 'lucide-react';
import { ChannelId, PlayerProfile } from '../types';
import { AvatarBadge } from './AvatarBadge';
import { sfx } from '../lib/audio';

interface BottomDockProps {
  profile: PlayerProfile;
  isSignedIn: boolean;
  onOpenProfile: () => void;
  onOpenChannel: (id: ChannelId) => void;
  onToggleSound: () => void;
  onToggleClockFormat: () => void;
}

export function BottomDock({
  profile,
  isSignedIn,
  onOpenProfile,
  onOpenChannel,
  onToggleSound,
  onToggleClockFormat,
}: BottomDockProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hours24 = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const displayHour = profile.clock24h
    ? String(hours24).padStart(2, '0')
    : String(hours24 % 12 || 12);
  const amPm = profile.clock24h ? '' : hours24 >= 12 ? 'PM' : 'AM';

  const dateLabel = now.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <footer className="relative w-full shrink-0 select-none pt-3">
      {/* Subtle sculpted silver-white wave edge reminiscent of classic console docks */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-6 overflow-hidden">
        <svg
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          className="w-full h-full"
          aria-hidden="true"
        >
          <path
            d="M0,44 C260,44 330,8 480,8 L960,8 C1110,8 1180,44 1440,44 L1440,48 L0,48 Z"
            fill="#d9e4ee"
            fillOpacity="0.92"
          />
          <path
            d="M0,46 C260,46 330,11 480,11 L960,11 C1110,11 1180,46 1440,46"
            fill="none"
            stroke="#5cb9e8"
            strokeOpacity="0.65"
            strokeWidth="2.5"
          />
        </svg>
      </div>

      <div className="relative bg-gradient-to-b from-[#e4ecf4] via-[#d8e3ee] to-[#cfdbe7] border-t border-white/70 px-4 sm:px-8 py-3 sm:py-3.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          {/* Left orb cluster: Player Profile / Account */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onOpenProfile();
              }}
              className="dock-orb h-12 sm:h-14 pl-2 pr-4 rounded-full flex items-center gap-2.5 cursor-pointer"
              aria-label={isSignedIn ? 'Open player profile' : 'Sign in to sync'}
            >
              <AvatarBadge avatarId={profile.avatarId} color={profile.avatarColor} size="sm" />
              <div className="text-left leading-tight hidden sm:block">
                <div className="text-xs font-semibold text-slate-800 whitespace-nowrap max-w-[120px] truncate">
                  {profile.displayName}
                </div>
                <div className="text-[11px] text-slate-500 whitespace-nowrap">
                  {isSignedIn ? 'Synced' : 'Sign in'}
                </div>
              </div>
            </button>
          </div>

          {/* Center live clock & date (clickable to toggle 12h/24h) */}
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onToggleClockFormat();
            }}
            className="flex flex-col items-center justify-center rounded-2xl px-4 py-1 hover:bg-white/45 transition-colors cursor-pointer"
            title="Toggle 12-hour / 24-hour clock"
          >
            <div className="flex items-baseline gap-1.5 font-mono tabular-nums text-slate-700 leading-none">
              <span className="text-2xl sm:text-3xl font-semibold tracking-tight">
                {displayHour}
                <span className="opacity-70">:</span>
                {minutes}
              </span>
              {amPm && <span className="text-xs font-semibold text-slate-500">{amPm}</span>}
            </div>
            <span className="text-xs font-medium text-slate-500 mt-0.5 whitespace-nowrap">
              {dateLabel}
            </span>
          </button>

          {/* Right orb cluster: Sound, Trophies, Global Board */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => {
                onToggleSound();
              }}
              className="dock-orb w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center cursor-pointer"
              aria-label={profile.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              title={profile.soundEnabled ? 'Mute audio' : 'Unmute audio'}
            >
              {profile.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-sky-600" />
              ) : (
                <VolumeX className="w-5 h-5 text-slate-400" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.openChannel();
                onOpenChannel('trophies');
              }}
              className="dock-orb w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center cursor-pointer"
              aria-label="Open Trophy Case"
              title="Trophy Case"
            >
              <Trophy className="w-5 h-5 text-amber-500" />
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.openChannel();
                onOpenChannel('leaderboard');
              }}
              className="dock-orb w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center cursor-pointer"
              aria-label="Open Global Board"
              title="Global Board"
            >
              <BarChart3 className="w-5 h-5 text-sky-600" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
