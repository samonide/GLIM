import { useState, type ReactNode } from 'react';
import { CHARMS, charmMarkup, EYE_STYLES, type CharmKey, type EyeStyleKey } from '../engine/charms';
import { computeSkin } from '../engine/color';
import { EYE_STROKE, eyeTransform, layoutFace, resolveExpression } from '../engine/face';
import { MOODS, type Pose } from '../engine/moods';
import { CURATED_COLORS } from '../engine/palettes';
import type { GlimPreset } from '../engine/portrait';
import { SHAPE_KEYS, SHAPES } from '../engine/shapes';
import { Choices } from './Choices';
import { Portrait } from './Portrait';

export type PresetChange = Partial<Omit<GlimPreset, 'theme'>>;

interface PickersProps {
  readonly preset: GlimPreset;
  readonly onChange: (change: PresetChange) => void;
}

const SHAPE_OPTIONS = SHAPE_KEYS.map((id) => ({ id, name: SHAPES[id].name }));
const TABS = ['Shape', 'Mood', 'Color', 'Charm', 'Eyes'] as const;
type Tab = (typeof TABS)[number];

/** Charms and eyes are previewed on an invisible, forward-facing glim. */
const PREVIEW_BODY = { faceY: 0, reach: 80, top: 0, side: 44, bowX: 0 };
const FORWARD: Pose = { gx: 0, gy: 0, eyeW: 17, eyeH: 34, lean: 0, droop: 0, rightEye: 1, cheek: 1 };
const FORWARD_FACE = layoutFace(FORWARD, 'open', PREVIEW_BODY);

const CHARM_VIEW: Readonly<Record<CharmKey, string>> = {
  none: '-50 -50 100 100',
  sprout: '-50 -68 100 100',
  bow: '-50 -42 100 100',
  crown: '-50 -62 100 100',
  halo: '-50 -70 100 100',
  headphones: '-66 -48 132 100',
  glasses: '-66 -50 132 100',
  antenna: '-50 -64 100 100',
};

function CharmPreview({ id }: { id: CharmKey }) {
  if (id === 'none') {
    return (
      <svg viewBox={CHARM_VIEW.none} fill="none" stroke="currentColor" strokeWidth="5" aria-hidden="true">
        <circle r="20" />
        <path d="M -14,14 L 14,-14" />
      </svg>
    );
  }
  return (
    <svg
      viewBox={CHARM_VIEW[id]}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: charmMarkup(id, { ...PREVIEW_BODY, top: id === 'headphones' ? -22 : 0 }, FORWARD_FACE) }}
    />
  );
}

function EyesPreview({ id }: { id: EyeStyleKey }) {
  const { glyph } = resolveExpression('idle', id);
  const round = id === 'anime' ? { eyeW: 28, eyeH: 28 } : {};
  const { eyes } = layoutFace({ ...FORWARD, ...round }, glyph, PREVIEW_BODY);
  return (
    <svg viewBox="-50 -42 100 84" aria-hidden="true">
      {eyes.map((e) => (
        <path
          key={e.x}
          d={e.d}
          transform={eyeTransform(e)}
          fill={e.stroked ? 'none' : 'currentColor'}
          stroke={e.stroked ? 'currentColor' : 'none'}
          strokeWidth={EYE_STROKE}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

function ColorPicker({ preset, onChange }: PickersProps) {
  const isCustom = !CURATED_COLORS.some((c) => c.hex.toUpperCase() === preset.color.toUpperCase());
  return (
    <div className="swatches">
      {CURATED_COLORS.map((c) => (
        <label
          key={c.id}
          className="swatch"
          title={c.name}
          style={{ '--swatch': computeSkin(c.hex, preset.theme).body } as React.CSSProperties}
        >
          <input
            type="radio"
            name="color"
            aria-label={c.name}
            checked={c.hex.toUpperCase() === preset.color.toUpperCase()}
            onChange={() => onChange({ color: c.hex, colorName: c.name })}
          />
        </label>
      ))}
      <label className={`custom-color${isCustom ? ' is-chosen' : ''}`}>
        <input
          type="color"
          value={preset.color}
          aria-label="Custom color"
          onChange={(e) => onChange({ color: e.target.value.toUpperCase(), colorName: 'Custom' })}
        />
        <span>{isCustom ? preset.color : 'Pick your own'}</span>
      </label>
    </div>
  );
}

export function Pickers({ preset, onChange }: PickersProps) {
  const [tab, setTab] = useState<Tab>('Mood');
  const { shape, color, eyes, theme } = preset;

  const section = (title: Tab, content: ReactNode) => (
    <section className={`picker${tab === title ? ' is-open' : ''}`} aria-label={title}>
      <h2>{title}</h2>
      {content}
    </section>
  );

  return (
    <>
      <div className="tabs" role="group" aria-label="Customize">
        {TABS.map((t) => (
          <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className="column column-left">
        {section(
          'Shape',
          <Choices
            name="shape"
            options={SHAPE_OPTIONS}
            value={shape}
            onChange={(id) => onChange({ shape: id })}
            preview={(id) => <Portrait shape={id} color={color} mood="idle" eyes={eyes} theme={theme} />}
          />,
        )}
        {section(
          'Charm',
          <Choices
            name="charm"
            options={CHARMS}
            value={preset.charm}
            onChange={(id) => onChange({ charm: id })}
            preview={(id) => <CharmPreview id={id} />}
          />,
        )}
        {section(
          'Eyes',
          <Choices
            name="eyes"
            options={EYE_STYLES}
            value={eyes}
            onChange={(id) => onChange({ eyes: id })}
            preview={(id) => <EyesPreview id={id} />}
          />,
        )}
      </div>
      <div className="column column-right">
        {section(
          'Mood',
          <Choices
            name="mood"
            options={MOODS}
            value={preset.mood}
            onChange={(id) => onChange({ mood: id })}
            preview={(id) => <Portrait shape={shape} color={color} mood={id} eyes={eyes} theme={theme} />}
          />,
        )}
        {section('Color', <ColorPicker preset={preset} onChange={onChange} />)}
      </div>
    </>
  );
}
