import { memo } from 'react';
import { portraitMarkup, type GlimLook } from '../engine/portrait';

/** A still glim preview, cropped closer than an export because it never wears a charm. */
export const Portrait = memo(function Portrait({ shape, color, mood, eyes, theme }: Omit<GlimLook, 'charm'>) {
  const markup = portraitMarkup({ shape, color, mood, eyes, theme, charm: 'none' });
  return <svg viewBox="-106 -110 212 212" aria-hidden="true" dangerouslySetInnerHTML={{ __html: markup }} />;
});
