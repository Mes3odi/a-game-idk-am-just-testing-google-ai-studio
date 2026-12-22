import { useEffect, useState } from 'react';
import { ArrowLeft, Play } from 'lucide-react';
import { ChannelDef } from '../types';
import { GameId } from '../config/validation';
import { ChannelArt } from './ChannelArt';
import { formatScore } from '../data/channels';
import { sfx } from '../lib/audio';

interface ChannelPreviewModalProps {
  channel: ChannelDef;
  bestScore?: number;
  onBack: () => void;
  onStart: (modeId: string) => void;
}

export function ChannelPreviewModal({
  channel,
  bestScore,
  onBack,
  onStart,
}: ChannelPreviewModalProps) {
  const defaultMode = channel.modes?.[0]?.id || 'standard';
  const [selectedMode, setSelectedMode] = useState(defaultMode);

  useEffect(() => {
    setSelectedMode(channel.modes?.[0]?.id || 'standard');
  }, [channel.id, channel.modes]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sfx.back();
        onBack();
      } else if (e.key === 'Enter') {
        sfx.startGame();
        onStart(selectedMode);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onBack, onStart, selectedMode]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-6 bg-slate-900/25 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="channel-preview-title"
    >
      <div className="porcelain-stage animate-channel-open max-w-2xl w-full overflow-hidden flex flex-col max-h-[92vh]">
        {/* Large glossy banner preview */}
        <div className="relative h-48 sm:h-60 w-full border-b border-slate-200/80 overflow-hidden shrink-0">
          <ChannelArt channel={channel} />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/65 via-slate-900/15 to-transparent pointer-events-none" />
          <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-sky-100/95 mb-0.5">{channel.subtitle}</p>
              <h2
                id="channel-preview-title"
                className="text-3xl sm:text-4xl font-bold text-white tracking-tight drop-shadow-sm"
              >
                {channel.title}
              </h2>
            </div>
            {channel.isGame && (
              <div className="text-right shrink-0">
                <p className="text-[11px] font-medium text-sky-100/90">Personal Best</p>
                <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-white drop-shadow-sm">
                  {formatScore(channel.id as GameId, bestScore)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Details & mode selector */}
        <div className="p-6 sm:p-7 overflow-y-auto flex-1 space-y-5">
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {channel.description}
          </p>

          {channel.rules.length > 0 && (
            <ul className="space-y-1.5 text-sm text-slate-600 border-t border-slate-200/80 pt-4">
              {channel.rules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-sky-600 mt-0.5 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          )}

          {channel.modes && channel.modes.length > 0 && (
            <div className="pt-2">
              <p className="text-xs font-semibold text-slate-500 mb-2.5">Choose Mode</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {channel.modes.map((mode) => {
                  const active = selectedMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => {
                        sfx.click();
                        setSelectedMode(mode.id);
                      }}
                      className={`text-left px-3.5 py-2.5 rounded-2xl border transition-all cursor-pointer ${
                        active
                          ? 'bg-sky-50 border-sky-400 shadow-[0_0_0_3px_rgba(56,189,248,0.2)]'
                          : 'bg-white border-slate-200 hover:border-sky-300'
                      }`}
                    >
                      <div className={`text-sm font-semibold whitespace-nowrap truncate ${active ? 'text-sky-800' : 'text-slate-800'}`}>
                        {mode.label}
                      </div>
                      <div className="text-[11px] text-slate-500 whitespace-nowrap truncate">
                        {mode.detail}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Classic Wii-inspired bottom two-button stage footer */}
        <div className="px-6 py-4 bg-gradient-to-b from-[#eef4fa] to-[#e1ebf4] border-t border-slate-200/80 flex items-center justify-between gap-4 shrink-0">
          <button
            type="button"
            onClick={() => {
              sfx.back();
              onBack();
            }}
            className="aero-btn-secondary px-6 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Menu
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.startGame();
              onStart(selectedMode);
            }}
            className="aero-btn-primary px-9 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Start
          </button>
        </div>
      </div>
    </div>
  );
}
