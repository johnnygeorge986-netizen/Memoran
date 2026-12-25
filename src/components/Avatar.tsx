import React, { useState } from 'react';
import { getInitials } from '../utils/countdown';
import type { GroupType } from '../types';

const GROUP_BG: Record<GroupType, string> = {
  famille: 'from-[#1B314A] to-[#101D2C] text-[#F3E9D2]',
  amis: 'from-[#2A4A43] to-[#1A312C] text-[#E6F0EA]',
  collegues: 'from-[#3A4352] to-[#1E2631] text-[#E8ECF2]',
  amour: 'from-[#5A2D37] to-[#34171E] text-[#F7E6EA]',
  connaissances: 'from-[#4A4336] to-[#2C271F] text-[#F2ECDF]',
  autres: 'from-[#2B333D] to-[#161B22] text-[#E5E8EC]',
};

interface AvatarProps {
  firstName: string;
  lastName?: string;
  photoUrl?: string;
  group?: GroupType;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'w-9 h-9 text-xs',
  md: 'w-12 h-12 text-sm',
  lg: 'w-16 h-16 text-lg',
  xl: 'w-24 h-24 text-2xl',
};

export const Avatar: React.FC<AvatarProps> = ({
  firstName,
  lastName = '',
  photoUrl = '',
  group = 'autres',
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(photoUrl) && !imgFailed;

  if (showImage) {
    return (
      <img
        src={photoUrl}
        alt={`${firstName} ${lastName}`.trim()}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${SIZE_CLASSES[size]} rounded-full object-cover shrink-0 ring-1 ring-[#101D2C]/10 dark:ring-[#D8B66C]/25 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={`${firstName} ${lastName}`.trim()}
      className={`${SIZE_CLASSES[size]} rounded-full bg-gradient-to-br ${GROUP_BG[group]} flex items-center justify-center font-display font-semibold tracking-wide shrink-0 ring-1 ring-[#D8B66C]/30 ${className}`}
    >
      {getInitials(firstName, lastName)}
    </div>
  );
};
