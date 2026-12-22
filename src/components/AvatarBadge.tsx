import {
  CircleDot,
  Cloud,
  Crown,
  Droplets,
  Leaf,
  Music,
  Sparkles,
  Star,
} from 'lucide-react';
import { AvatarColor, AvatarId } from '../config/validation';
import { AVATAR_COLOR_STYLES } from '../data/channels';

interface AvatarBadgeProps {
  avatarId: AvatarId;
  color: AvatarColor;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarBadgeProps['size']>, { box: string; icon: string }> = {
  sm: { box: 'w-8 h-8', icon: 'w-4 h-4' },
  md: { box: 'w-10 h-10', icon: 'w-5 h-5' },
  lg: { box: 'w-14 h-14', icon: 'w-7 h-7' },
  xl: { box: 'w-20 h-20', icon: 'w-10 h-10' },
};

function renderAvatarIcon(avatarId: AvatarId, className: string) {
  switch (avatarId) {
    case 'star':
      return <Star className={className} />;
    case 'cloud':
      return <Cloud className={className} />;
    case 'drop':
      return <Droplets className={className} />;
    case 'leaf':
      return <Leaf className={className} />;
    case 'note':
      return <Music className={className} />;
    case 'spark':
      return <Sparkles className={className} />;
    case 'orb':
      return <CircleDot className={className} />;
    case 'crown':
      return <Crown className={className} />;
  }
}

export function AvatarBadge({ avatarId, color, size = 'md', className = '' }: AvatarBadgeProps) {
  const palette = AVATAR_COLOR_STYLES[color] || AVATAR_COLOR_STYLES.sky;
  const dims = SIZE_CLASSES[size];

  return (
    <div
      className={`glass-sheen rounded-full bg-gradient-to-b ${palette.bg} flex items-center justify-center text-white shadow-inner ring-2 ring-white/80 shrink-0 ${dims.box} ${className}`}
      aria-hidden="true"
    >
      {renderAvatarIcon(avatarId, `${dims.icon} drop-shadow-sm relative z-10`)}
    </div>
  );
}
