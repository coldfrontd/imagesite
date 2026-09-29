import { useEffect, useMemo, useState } from 'react';
import type { Mode, OutputFormat, ProcessSettings, ResizeSpec } from '../lib/image/types';
import { NumberField, Segmented, SelectField } from './controls';
import { useImageQueue } from './useImageQueue';
import { Workspace } from './Workspace';

const PRESETS = [
  { w: 1920, h: 1080, label: 'Full HD' },
  { w: 1280, h: 720, label: 'HD' },
  { w: 1080, h: 1080, label: 'Square' },
  { w: 1200, h: 630, label: 'Social share' },
  { w: 800, h: 600, label: 'Small' },
];

const FORMATS: { value: OutputFormat | 'original'; label: string }[] = [
  { value: 'original', label: 'Original format' },
  { value: 'jpeg', label: 'JPG' },
  { value: 'png', label: 'PNG' },
  { value: 'webp', label: 'WebP' },
  { value: 'avif', label: 'AVIF' },
];

const MODES: { value: Mode; label: string }[] = [
  { value: 'quality', label: 'High' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'compression', label: 'Small' },
];

export function Resizer() {
  const [by, setBy] = useState<'pixels' | 'percent'>('pixels');
  const [width, setWidth] = useState<number | ''>('');
  const [height, setHeight] = useState<number | ''>('');
  const [keep, setKeep] = useState(true);
  const [percent, setPercent] = useState<number | ''>(50);
  const [format, setFormat] = useState<OutputFormat | 'original'>('original');
  const [mode, setMode] = useState<Mode>('quality');

  const settings = useMemo<ProcessSettings>(() => {
    let resize: ResizeSpec = { kind: 'none' };
    if (by === 'percent' && percent !== '' && percent > 0) resize = { kind: 'scale', percent };
    if (by === 'pixels' && width !== '' && height !== '' && width > 0 && height > 0) {
      resize = { kind: 'box', width, height, keepAspect: keep };
    }
    return { format, mode, resize, targetBytes: null, background: '#ffffff' };
  }, [by, width, height, keep, percent, format, mode]);

  const queue = useImageQueue(settings, 'image-resizer');
  // The first usable image in list order drives the pre-filled size and aspect ratio.
  const first = queue.items.find((i) => !i.fatal)?.result;
  const ratio = first ? first.origWidth / first.origHeight : null;

  // Pre-fill the fields with the first image's size; reset when the list is cleared.
  useEffect(() => {
    if (first && width === '' && height === '') {
      setWidth(first.origWidth);
      setHeight(first.origHeight);
    }
  }, [first, width, height]);
  useEffect(() => {
    if (queue.items.length === 0) {
      setWidth('');
      setHeight('');
    }
  }, [queue.items.length]);

  const onWidth = (v: number | '') => {
    setWidth(v);
    if (keep && ratio && v !== '') setHeight(Math.max(1, Math.round(v / ratio)));
  };
  const onHeight = (v: number | '') => {
    setHeight(v);
    if (keep && ratio && v !== '') setWidth(Math.max(1, Math.round(v * ratio)));
  };

  const multi = queue.items.length > 1;

  const panel = (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Segmented
          label="Resize by"
          value={by}
          options={[
            { value: 'pixels', label: 'Pixels' },
            { value: 'percent', label: 'Percentage' },
          ]}
          onChange={setBy}
        />
        <SelectField label="Output format" value={format} options={FORMATS} onChange={setFormat} />
        <Segmented label="Quality" value={mode} options={MODES} onChange={setMode} />
      </div>

      {by === 'pixels' ? (
        <div className="grid gap-4 lg:grid-cols-[auto_1fr] lg:items-end">
          <div>
            <div className="flex items-end gap-2">
              <div className="w-32">
                <NumberField label="Width" value={width} onChange={onWidth} suffix="px" />
              </div>
              <span className="pb-2 text-muted" aria-hidden="true">
                ×
              </span>
              <div className="w-32">
                <NumberField label="Height" value={height} onChange={onHeight} suffix="px" />
              </div>
            </div>
            <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-fg">
              <input
                type="checkbox"
                checked={keep}
                onChange={(e) => {
                  setKeep(e.target.checked);
                  if (e.target.checked && ratio && width !== '') setHeight(Math.max(1, Math.round(width / ratio)));
                }}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              Preserve aspect ratio
            </label>
          </div>
          <div>
            <p className="label">Presets</p>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className="btn btn-secondary h-8 px-3 text-xs"
                  onClick={() => {
                    setWidth(p.w);
                    setHeight(p.h);
                  }}
                  aria-label={`${p.label}: ${p.w} by ${p.h} pixels`}
                >
                  <span className="tabular-nums">
                    {p.w} × {p.h}
                  </span>
                  <span className="text-muted">{p.label}</span>
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs leading-5 text-muted lg:col-span-2">
            {keep
              ? multi
                ? 'Each image is scaled to fit inside this box, keeping its own proportions.'
                : 'The image is scaled to fit inside this box without distortion.'
              : 'The image is stretched to exactly this size.'}
            {first && !multi && ` Original: ${first.origWidth} × ${first.origHeight} px.`}
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-32">
            <NumberField label="Scale" value={percent} onChange={setPercent} max={400} suffix="%" />
          </div>
          {[25, 50, 75].map((p) => (
            <button key={p} type="button" className="btn btn-secondary" aria-pressed={percent === p} onClick={() => setPercent(p)}>
              {p}%
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return <Workspace queue={queue} tool="image-resizer" settings={panel} dropLabel="Drop images to resize" />;
}
