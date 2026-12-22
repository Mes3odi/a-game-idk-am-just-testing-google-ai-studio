import { useState } from 'react';
import { Award, BarChart3, Music, Trophy } from 'lucide-react';
import { ChannelDef } from '../types';

interface ChannelArtProps {
  channel: ChannelDef;
  className?: string;
}

function CustomChannelVisual({ channelId }: { channelId: ChannelDef['id'] }) {
  if (channelId === 'echo') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#f2f6ff] via-[#e4ecff] to-[#d9e4fb] flex items-center justify-center relative overflow-hidden">
        <div className="absolute -top-12 -right-8 w-44 h-44 rounded-full bg-white/60 blur-2xl" />
        <div className="absolute -bottom-10 -left-8 w-40 h-40 rounded-full bg-sky-200/40 blur-2xl" />
        <div className="relative grid grid-cols-2 gap-2.5 p-3 rounded-[20px] bg-white/75 border border-white shadow-[0_12px_28px_-12px_rgba(30,58,95,0.28)]">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-b from-[#67e8f9] to-[#0284c7] shadow-inner ring-1 ring-white/80 flex items-center justify-center glass-sheen" />
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-b from-[#fcd34d] to-[#f59e0b] shadow-inner ring-1 ring-white/80 flex items-center justify-center glass-sheen" />
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-b from-[#6ee7b7] to-[#059669] shadow-inner ring-1 ring-white/80 flex items-center justify-center glass-sheen" />
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-b from-[#fda4af] to-[#e11d48] shadow-inner ring-1 ring-white/80 flex items-center justify-center glass-sheen" />
          <div className="w-8 h-8 rounded-full bg-white border border-slate-200 shadow-md absolute inset-0 m-auto flex items-center justify-center">
            <Music className="w-3.5 h-3.5 text-slate-600" />
          </div>
        </div>
      </div>
    );
  }

  if (channelId === 'trophies') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#fffaf0] via-[#fef2d8] to-[#fde6b8] flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(255,255,255,0.85),transparent_65%)]" />
        <div className="relative flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white/85 border border-amber-200 shadow-sm flex items-center justify-center -rotate-6">
            <Award className="w-5 h-5 text-amber-500" />
          </div>
          <div className="w-16 h-16 rounded-full bg-gradient-to-b from-[#fde68a] via-[#f59e0b] to-[#d97706] shadow-[0_12px_24px_-8px_rgba(217,119,6,0.55)] ring-2 ring-white flex items-center justify-center glass-sheen z-10">
            <Trophy className="w-8 h-8 text-white drop-shadow-sm relative z-10" />
          </div>
          <div className="w-11 h-11 rounded-2xl bg-white/85 border border-sky-200 shadow-sm flex items-center justify-center rotate-6">
            <Award className="w-5 h-5 text-sky-500" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-[#eff8ff] via-[#dff0ff] to-[#cce7fd] flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,255,255,0.9),transparent_65%)]" />
      <div className="relative flex items-end gap-2.5 h-24 px-5 pb-2 pt-3 rounded-[20px] bg-white/70 border border-white shadow-[0_12px_28px_-12px_rgba(2,132,199,0.28)]">
        <div className="w-8 h-11 rounded-t-xl bg-gradient-to-b from-[#7dd3fc] to-[#0284c7] glass-sheen flex items-start justify-center pt-1.5 text-[11px] font-bold text-white font-mono">
          2
        </div>
        <div className="w-9 h-16 rounded-t-xl bg-gradient-to-b from-[#fde68a] to-[#f59e0b] glass-sheen flex items-start justify-center pt-1.5 text-[11px] font-bold text-white font-mono shadow-md">
          1
        </div>
        <div className="w-8 h-9 rounded-t-xl bg-gradient-to-b from-[#6ee7b7] to-[#059669] glass-sheen flex items-start justify-center pt-1.5 text-[11px] font-bold text-white font-mono">
          3
        </div>
        <BarChart3 className="w-4 h-4 text-sky-600/70 absolute -top-2 -right-2 bg-white rounded-full p-0.5 shadow" />
      </div>
    </div>
  );
}

export function ChannelArt({ channel, className = '' }: ChannelArtProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (channel.imageUrl && !imgFailed) {
    return (
      <div className={`w-full h-full relative overflow-hidden bg-gradient-to-br from-sky-50 to-slate-100 ${className}`}>
        <img
          src={channel.imageUrl}
          alt={channel.title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`w-full h-full object-cover object-center transition-transform duration-300 ${channel.imageScaleClass || ''}`}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-slate-900/8 pointer-events-none" />
      </div>
    );
  }

  return (
    <div className={`w-full h-full relative overflow-hidden ${className}`}>
      <CustomChannelVisual channelId={channel.id} />
    </div>
  );
}
