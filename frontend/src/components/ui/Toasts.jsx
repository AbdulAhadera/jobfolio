/**
 * Toasts.jsx - Short messages (success / error / info) shown bottom-right. Triggered by toast() from AppContext.
 */
import { TbAlertCircle, TbCircleCheck, TbInfoCircle } from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';

const TONES = {
  success: { bar: 'border-l-success-fg', icon: TbCircleCheck, color: 'text-success-fg' },
  danger: { bar: 'border-l-danger-fg', icon: TbAlertCircle, color: 'text-danger-fg' },
  info: { bar: 'border-l-accent', icon: TbInfoCircle, color: 'text-accent' },
};

export default function Toasts() {
  const { toasts } = useApp();
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex w-[22rem] max-w-[calc(100%-2rem)] flex-col gap-2" aria-live="polite">
      {toasts.map((t) => {
        const tone = TONES[t.tone] || TONES.info;
        const Icon = tone.icon;
        return (
          <div key={t.id} className={`flex items-start gap-2.5 rounded-sm border border-l-4 border-line bg-surface px-3 py-2.5 text-sm shadow-lg shadow-brand-navy/10 ${tone.bar}`}>
            <Icon size={18} className={`mt-px shrink-0 ${tone.color}`} />
            <p className="font-medium">{t.message}</p>
          </div>
        );
      })}
    </div>
  );
}
