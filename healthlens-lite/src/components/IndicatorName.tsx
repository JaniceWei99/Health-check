import { useState, useRef, useEffect } from 'react';
import { HelpCircle } from 'lucide-react';
import { getIndicatorExplanation } from '../lib/indicator-explain';

interface Props {
  name: string;
  className?: string;
}

export default function IndicatorName({ name, className = '' }: Props) {
  const explanation = getIndicatorExplanation(name);
  const [show, setShow] = useState(false);
  const [position, setPosition] = useState<'bottom' | 'top'>('bottom');
  const iconRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (show && iconRef.current) {
      const rect = iconRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setPosition(spaceBelow < 120 ? 'top' : 'bottom');
    }
  }, [show]);

  if (!explanation) {
    return <span className={className}>{name}</span>;
  }

  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      {name}
      <span
        ref={iconRef}
        className="relative inline-flex"
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
      >
        <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-indigo-500 cursor-help transition-colors" />
        {show && (
          <div
            ref={tipRef}
            className={`absolute z-50 w-64 px-3 py-2 text-xs leading-relaxed text-gray-700 bg-white rounded-lg shadow-lg border border-gray-200 ${
              position === 'bottom'
                ? 'top-full mt-1 left-1/2 -translate-x-1/2'
                : 'bottom-full mb-1 left-1/2 -translate-x-1/2'
            }`}
          >
            <div className="font-medium text-gray-900 mb-0.5">{name}</div>
            {explanation}
          </div>
        )}
      </span>
    </span>
  );
}
