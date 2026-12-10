/**
 * Avatar.jsx - Square initials avatar (no photos are stored).
 * size: 'sm' | 'md' | 'lg' | 'xl'   tone: 'accent' | 'navy'
 */
import { initials } from '../../utils/format.js';

const SIZES = { sm: 'size-7 text-[11px]', md: 'size-9 text-xs', lg: 'size-12 text-base', xl: 'size-16 text-xl' };
const TONES = { accent: 'bg-accent-soft text-accent', navy: 'bg-brand-navy text-white', sidebar: 'bg-sidebar-hover text-white' };

export default function Avatar({ name, size = 'md', tone = 'accent' }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-sm font-bold ${SIZES[size]} ${TONES[tone]}`} aria-hidden="true">
      {initials(name)}
    </span>
  );
}
