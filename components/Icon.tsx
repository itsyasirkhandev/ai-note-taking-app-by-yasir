import React from 'react';
import { icons } from 'lucide-react';

interface IconProps {
  name: keyof typeof icons;
  className?: string;
  size?: number;
}

const Icon: React.FC<IconProps> = ({ name, className = 'w-6 h-6', size = 24 }) => {
  const LucideIcon = icons[name];

  if (!LucideIcon) {
    // Fallback or error handling
    return null;
  }

  return <LucideIcon className={className} size={size} />;
};

export default Icon;
