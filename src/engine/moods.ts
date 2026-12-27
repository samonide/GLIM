export type MoodKey =
  | 'idle'
  | 'happy'
  | 'excited'
  | 'laughing'
  | 'curious'
  | 'thinking'
  | 'speaking'
  | 'listening'
  | 'surprised'
  | 'shy'
  | 'proud'
  | 'suspicious'
  | 'confused'
  | 'sad'
  | 'error'
  | 'sleepy';

/** Numbers only, so any mood can glide into any other. */
export interface Pose {
  /** Where the face points on the ball, -1 to 1 on each axis. */
  readonly gx: number;
  readonly gy: number;
  readonly eyeW: number;
  readonly eyeH: number;
  /** Rotation shared by both eyes, in degrees. */
  readonly lean: number;
  /** Mirrored rotation; positive droops the outer corners. */
  readonly droop: number;
  /** Height of the right eye relative to the left. */
  readonly rightEye: number;
  readonly cheek: number;
}

export type Glyph = 'open' | 'spark' | 'up' | 'down' | 'cross';

export interface MoodSpec {
  readonly id: MoodKey;
  readonly name: string;
  readonly pose: Pose;
  /** Set when the mood dictates the eyes, whatever eye style is chosen. */
  readonly glyph?: Glyph;
}

const REST: Pose = { gx: 0, gy: 0, eyeW: 17, eyeH: 34, lean: 0, droop: 0, rightEye: 1, cheek: 1 };
const pose = (changes: Partial<Pose>): Pose => ({ ...REST, ...changes });

export const MOODS: readonly MoodSpec[] = [
  { id: 'idle', name: 'Idle', pose: pose({ gx: 0.3, gy: -0.3, lean: -14 }) },
  { id: 'happy', name: 'Happy', pose: pose({ gy: -0.12 }), glyph: 'up' },
  { id: 'excited', name: 'Excited', pose: pose({ gy: 0.02, eyeW: 27, eyeH: 36 }) },
  { id: 'laughing', name: 'Laughing', pose: pose({ gx: -0.1, gy: -0.3, lean: -8, cheek: 1.15 }), glyph: 'up' },
  { id: 'curious', name: 'Curious', pose: pose({ gx: 0.38, gy: 0.05, eyeW: 18, eyeH: 32, lean: 12, rightEye: 0.72 }) },
  { id: 'thinking', name: 'Thinking', pose: pose({ gx: 0.42, gy: -0.5, eyeW: 15, eyeH: 27, lean: 8 }) },
  { id: 'speaking', name: 'Speaking', pose: pose({ gx: -0.18, eyeH: 31 }) },
  { id: 'listening', name: 'Listening', pose: pose({ gx: -0.42, gy: -0.08, lean: -9 }) },
  { id: 'surprised', name: 'Surprised', pose: pose({ gy: -0.08, eyeW: 33, eyeH: 35 }) },
  { id: 'shy', name: 'Shy', pose: pose({ gx: -0.36, gy: 0.24, eyeW: 14, eyeH: 23, lean: 10, cheek: 1.3 }) },
  { id: 'proud', name: 'Proud', pose: pose({ gy: -0.45 }), glyph: 'down' },
  { id: 'suspicious', name: 'Suspicious', pose: pose({ gx: 0.25, eyeW: 25, eyeH: 9 }), glyph: 'open' },
  { id: 'confused', name: 'Confused', pose: pose({ gx: -0.15, gy: -0.05, eyeH: 32, lean: -16, rightEye: 0.5 }) },
  { id: 'sad', name: 'Sad', pose: pose({ gy: 0.26, eyeW: 16, eyeH: 29, droop: 24, cheek: 0.85 }) },
  { id: 'error', name: 'Error', pose: pose({}), glyph: 'cross' },
  { id: 'sleepy', name: 'Sleepy', pose: pose({ gy: 0.24 }), glyph: 'down' },
];

export const PLEASANT_MOODS: readonly MoodKey[] = [
  'idle',
  'happy',
  'excited',
  'curious',
  'thinking',
  'speaking',
  'shy',
  'proud',
  'surprised',
  'laughing',
];

export function getMood(id: MoodKey): MoodSpec {
  return MOODS.find((m) => m.id === id) ?? MOODS[0];
}
