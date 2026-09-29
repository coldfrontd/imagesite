import { useMemo, useState } from 'react';
import { FORMAT_LABEL } from '../lib/image/formats';
import type { Mode, OutputFormat, ProcessSettings } from '../lib/image/types';
import { NumberField, Segmented, SelectField } from './controls';
import { useImageQueue } from './useImageQueue';
import { Workspace } from './Workspace';

const MODES: { value: Mode; label: string }[] = [
  { value: 'quality', label: 'Max quality' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'compression', label: 'Max compression' },
];

const FORMATS: { value: OutputFormat | 'original'; label: string }[] = [
  { value: 'original', label: 'Original format' },
  { value: 'webp', label: 'WebP' },
  { value: 'avif', label: 'AVIF' },
  { value: 'jpeg', label: 'JPG' },
  { value: 'png', label: 'PNG' },
];

type Width = 'original' | '1920' | '1600' | '1280' | '1024' | 'custom';
const WIDTHS: { value: Width; label: string }[] = [
  { value: 'original', label: 'Original' },
  { value: '1920', label: '1920 px' },
  { value: '1600', label: '1600 px' },
  { value: '1280', label: '1280 px' },
  { value: '1024', label: '1024 px' },
  { value: 'custom', label: 'Custom…' },
];

type Target = 'off' | '100' | '200' | '500' | '1024' | 'custom';
const TARGETS: { value: Target; label: string }[] = [
  { value: 'off', label: 'No target' },
  { value: '100', label: '100 KB' },
  { value: '200', label: '200 KB' },
  { value: '500', label: '500 KB' },
  { value: '1024', label: '1 MB' },
  { value: 'custom', label: 'Custom…' },
];

const FORMAT_HINT: Partial<Record<OutputFormat | 'original', string>> = {
  avif: 'Smallest files; encoding is slower.',
  png: 'Lossless or palette-reduced. Best for graphics.',
  jpeg: 'Transparency becomes white.',
};

export interface CompressorProps {
  tool: string;
  /** Fixes the output format (converter pages). */
  lockedFormat?: OutputFormat;
  defaultMode?: Mode;
  showTarget?: boolean;
  formats?: string;
  dropLabel?: string;
}

export function Compressor({ tool, lockedFormat, defaultMode = 'balanced', showTarget = true, formats, dropLabel }: CompressorProps) {
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [format, setFormat] = useState<OutputFormat | 'original'>(lockedFormat ?? 'original');
  const [width, setWidth] = useState<Width>('original');
  const [customWidth, setCustomWidth] = useState<number | ''>(1200);
  const [target, setTarget] = useState<Target>('off');
  const [customTarget, setCustomTarget] = useState<number | ''>(300);

  const settings = useMemo<ProcessSettings>(() => {
    const w = width === 'custom' ? Number(customWidth) : Number(width);
    const kb = target === 'custom' ? Number(customTarget) : Number(target);
    return {
      format: lockedFormat ?? format,
      mode,
      resize: width !== 'original' && w >= 1 ? { kind: 'maxWidth', width: w } : { kind: 'none' },
      targetBytes: showTarget && target !== 'off' && kb >= 1 ? kb * 1024 : null,
      background: '#ffffff',
    };
  }, [lockedFormat, format, mode, width, customWidth, target, customTarget, showTarget]);

  const queue = useImageQueue(settings, tool);
  const targetOn = settings.targetBytes !== null;

  const panel = (
    <div className={`grid gap-4 sm:grid-cols-2 ${showTarget ? 'lg:grid-cols-[minmax(0,1.5fr)_1fr_1fr_1fr]' : 'lg:grid-cols-[minmax(0,1.5fr)_1fr_1fr]'}`}>
      <div className="sm:col-span-2 lg:col-span-1">
        <Segmented label="Compression" value={mode} options={MODES} onChange={setMode} disabled={targetOn} />
        {targetOn && <p className="mt-1.5 text-xs text-muted">Quality is chosen automatically to hit the target size.</p>}
      </div>

      {lockedFormat ? (
        <div>
          <p className="label">Output format</p>
          <p className="field flex items-center bg-subtle font-medium">{FORMAT_LABEL[lockedFormat]}</p>
          {FORMAT_HINT[lockedFormat] && <p className="mt-1.5 text-xs text-muted">{FORMAT_HINT[lockedFormat]}</p>}
        </div>
      ) : (
        <SelectField label="Output format" value={format} options={FORMATS} onChange={setFormat} hint={FORMAT_HINT[format]} />
      )}

      <div className="grid gap-2">
        <SelectField label="Maximum width" value={width} options={WIDTHS} onChange={setWidth} />
        {width === 'custom' && (
          <NumberField label="Custom width" srLabel="in pixels" value={customWidth} onChange={setCustomWidth} suffix="px" />
        )}
      </div>

      {showTarget && (
        <div className="grid gap-2">
          <SelectField label="Target file size" value={target} options={TARGETS} onChange={setTarget} />
          {target === 'custom' && (
            <NumberField label="Custom size" srLabel="in kilobytes" value={customTarget} onChange={setCustomTarget} max={100000} suffix="KB" />
          )}
        </div>
      )}
    </div>
  );

  return <Workspace queue={queue} tool={tool} settings={panel} formats={formats} dropLabel={dropLabel} />;
}
