import React from 'react';
import { Palette, Check, RotateCcw } from 'lucide-react';
import { AccentId, LookSettings, ThemePresetId } from '../../types/planner';
import { ACCENT_PRESETS, THEME_PRESETS } from '../../data/themes';

interface LookViewProps {
  look: LookSettings;
  onUpdate: (patch: Partial<LookSettings>) => void;
  onReplayIntro: () => void;
}

export const LookView: React.FC<LookViewProps> = ({
  look,
  onUpdate,
  onReplayIntro,
}) => {
  return (
    <div className="space-y-6 pb-24 lg:pb-8 max-w-4xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-white/12 flex items-center justify-center">
            <Palette className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Look</h1>
            <p className="text-xs text-white/55">
              Theme changes the whole look. Colours change the accent.
            </p>
          </div>
        </div>

        <button
          onClick={onReplayIntro}
          className="px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/15 text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Replay Intro Wheel
        </button>
      </div>

      {/* Theme Presets (Video 1 Look Customizer) */}
      <div className="glass-card rounded-[28px] p-6 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-white/60">
          Themes (All 5 Reference Palettes)
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {(Object.keys(THEME_PRESETS) as ThemePresetId[]).map((id) => {
            const preset = THEME_PRESETS[id];
            const active = look.theme === id;
            return (
              <button
                key={id}
                onClick={() => onUpdate({ theme: id })}
                className={`rounded-2xl p-3 border text-left transition-all cursor-pointer ${
                  active
                    ? 'border-white bg-white/16 shadow-lg scale-[1.02]'
                    : 'border-white/12 bg-white/[0.05] hover:bg-white/10'
                }`}
              >
                <div
                  className="h-14 rounded-xl mb-2.5 relative overflow-hidden border border-white/15"
                  style={{ background: preset.bgGradient }}
                >
                  <div
                    className="absolute -bottom-3 -right-3 w-10 h-10 rounded-full blur-md"
                    style={{ background: preset.previewColors[1] }}
                  />
                  {active && (
                    <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-white text-slate-900 flex items-center justify-center">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold text-white truncate">{preset.name}</p>
                <p className="text-[10px] text-white/50 truncate">{preset.subtitle}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accent Colours */}
      <div className="glass-card rounded-[28px] p-6 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-white/60">
          Accent Colours
        </p>
        <div className="flex flex-wrap gap-3">
          {(Object.keys(ACCENT_PRESETS) as AccentId[]).map((id) => {
            const acc = ACCENT_PRESETS[id];
            const active = look.accent === id;
            return (
              <button
                key={id}
                onClick={() => onUpdate({ accent: id })}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'border-white bg-white/18 text-white'
                    : 'border-white/12 bg-white/[0.05] text-white/70 hover:text-white'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full"
                  style={{
                    backgroundColor: acc.secondary,
                    boxShadow: `0 0 10px ${acc.glow}`,
                  }}
                />
                {acc.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Glass & Atmosphere Sliders (Video 1) */}
      <div className="glass-card rounded-[28px] p-6 space-y-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-white/60">
          Glass & Atmosphere
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {[
            { key: 'blur' as const, label: 'Blur', min: 8, max: 36, unit: 'px' },
            { key: 'brightness' as const, label: 'Brightness', min: 75, max: 120, unit: '%' },
            { key: 'dimming' as const, label: 'Dimming', min: 0, max: 45, unit: '%' },
            { key: 'glassOpacity' as const, label: 'Glass', min: 6, max: 22, unit: '%' },
          ].map((slider) => (
            <div key={slider.key} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/85 font-medium">{slider.label}</span>
                <span className="text-white/60 tabular-nums">
                  {look[slider.key]}
                  {slider.unit}
                </span>
              </div>
              <input
                type="range"
                min={slider.min}
                max={slider.max}
                value={look[slider.key]}
                onChange={(e) =>
                  onUpdate({ [slider.key]: parseInt(e.target.value, 10) })
                }
                className="w-full h-1.5 bg-white/15 rounded-full cursor-pointer accent-violet-300"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
