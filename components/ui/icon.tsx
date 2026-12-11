import type { IconType } from 'react-icons';

export interface IconProps {
  icon: IconType;
  size?: number;
  className?: string;
}

export function Icon({ icon: IconComponent, size = 18, className }: IconProps) {
  return <IconComponent size={size} className={className} />;
}