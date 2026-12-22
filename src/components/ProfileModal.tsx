import { useEffect, useState } from 'react';
import { LogIn, LogOut, Save, X } from 'lucide-react';
import { PlayerProfile } from '../types';
import { AVATAR_COLORS, AVATAR_IDS, AvatarColor, AvatarId, LIMITS, sanitizeDisplayName } from '../config/validation';
import { AVATAR_COLOR_STYLES } from '../data/channels';
import { getXpLevel } from '../lib/storage';
import { AvatarBadge } from './AvatarBadge';
import { sfx } from '../lib/audio';

interface ProfileModalProps {
  profile: PlayerProfile;
  isSignedIn: boolean;
  authBusy: boolean;
  userEmail: string | null;
  onClose: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onSaveProfile: (displayName: string, avatarId: AvatarId, avatarColor: AvatarColor) => Promise<void>;
}

export function ProfileModal({
  profile,
  isSignedIn,
  authBusy,
  userEmail,
  onClose,
  onSignIn,
  onSignOut,
  onSaveProfile,
}: ProfileModalProps) {
  const [nameDraft, setNameDraft] = useState(profile.displayName);
  const [avatarId, setAvatarId] = useState<AvatarId>(profile.avatarId);
  const [avatarColor, setAvatarColor] = useState<AvatarColor>(profile.avatarColor);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setNameDraft(profile.displayName);
    setAvatarId(profile.avatarId);
    setAvatarColor(profile.avatarColor);
  }, [profile]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sfx.back();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const lvl = getXpLevel(profile.totalXp);

  const handleSave = async () => {
    const clean = sanitizeDisplayName(nameDraft);
    setSaving(true);
    try {
      await onSaveProfile(clean, avatarId, avatarColor);
      sfx.correct();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/25 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="porcelain-stage animate-channel-open max-w-lg w-full overflow-hidden flex flex-col max-h-[92vh]">
        <div className="px-6 py-4 bg-gradient-to-b from-white to-sky-50/70 border-b border-slate-200/80 flex items-center justify-between gap-4">
          <h2 id="profile-modal-title" className="text-xl font-bold text-slate-800">
            Player Profile
          </h2>
          <button
            type="button"
            onClick={() => {
              sfx.back();
              onClose();
            }}
            className="w-9 h-9 rounded-full hover:bg-slate-200/60 flex items-center justify-center text-slate-500 cursor-pointer"
            aria-label="Close profile dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Player header preview */}
          <div className="flex items-center gap-4">
            <AvatarBadge avatarId={avatarId} color={avatarColor} size="xl" />
            <div className="min-w-0 flex-1">
              <p className="text-xl font-bold text-slate-800 truncate">
                {sanitizeDisplayName(nameDraft)}
              </p>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                Level {lvl.level}
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span className="font-mono tabular-nums">{profile.totalXp.toLocaleString()} XP</span>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span className="font-mono tabular-nums">{profile.gamesPlayed} played</span>
              </p>
              <div className="w-full h-2 rounded-full bg-slate-200/90 mt-2.5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-500 transition-all duration-300"
                  style={{ width: `${lvl.pct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Nickname input */}
          <div>
            <label htmlFor="player-nickname" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Display Nickname
            </label>
            <input
              id="player-nickname"
              type="text"
              maxLength={LIMITS.displayNameMax}
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              placeholder="Enter nickname"
              className="w-full px-4 py-2.5 rounded-2xl bg-white border border-slate-300 text-sm text-slate-800 focus:outline-none focus:border-sky-400 focus:ring-3 focus:ring-sky-200/70"
            />
          </div>

          {/* Emblem selector */}
          <div>
            <p className="text-xs font-semibold text-slate-600 mb-2">Choose Emblem</p>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {AVATAR_IDS.map((id) => {
                const active = avatarId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setAvatarId(id);
                    }}
                    className={`p-1 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                      active ? 'ring-3 ring-sky-400 scale-105' : 'hover:scale-105 opacity-80 hover:opacity-100'
                    }`}
                    aria-label={`Select ${id} emblem`}
                  >
                    <AvatarBadge avatarId={id} color={avatarColor} size="sm" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Glossy orb color selector */}
          <div>
            <p className="text-xs font-semibold text-slate-600 mb-2">Orb Color</p>
            <div className="flex flex-wrap gap-2">
              {AVATAR_COLORS.map((color) => {
                const active = avatarColor === color;
                const palette = AVATAR_COLOR_STYLES[color];
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setAvatarColor(color);
                    }}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium cursor-pointer transition-all ${
                      active
                        ? 'border-sky-400 bg-sky-50 text-sky-900 shadow-sm'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-sky-300'
                    }`}
                  >
                    <span className={`w-3.5 h-3.5 rounded-full bg-gradient-to-b ${palette.bg} ring-1 ring-white`} />
                    {palette.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Account sync section */}
          <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
            {isSignedIn ? (
              <>
                <div className="text-xs text-slate-600 min-w-0">
                  <p className="font-semibold text-emerald-700">Cloud sync active</p>
                  {userEmail && <p className="text-slate-500 truncate max-w-[220px]">{userEmail}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sfx.back();
                    onSignOut();
                  }}
                  disabled={authBusy}
                  className="aero-btn-secondary px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <div className="text-xs text-slate-600">
                  <p className="font-semibold text-slate-800">Sync across devices</p>
                  <p className="text-slate-500">Sign in to save bests, badges & join the Global Board.</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    onSignIn();
                  }}
                  disabled={authBusy}
                  className="aero-btn-primary px-5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  {authBusy ? 'Connecting...' : 'Sign in with Google'}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="px-6 py-4 bg-gradient-to-b from-[#eef4fa] to-[#e1ebf4] border-t border-slate-200/80 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              sfx.back();
              onClose();
            }}
            className="aero-btn-secondary px-5 py-2 rounded-full text-sm font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="aero-btn-primary px-6 py-2 rounded-full text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
