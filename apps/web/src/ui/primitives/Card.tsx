import type { ElementType, ReactNode } from 'react';

interface CardProps {
  as?: ElementType;
  className?: string;
  children: ReactNode;
}

export function Card({ as: Tag = 'section', className, children }: CardProps) {
  return <Tag className={className ? `card ${className}` : 'card'}>{children}</Tag>;
}
