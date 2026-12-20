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

export interface MoodSpec {
  readonly id: MoodKey;
  readonly name: string;
  readonly chat: string;
}

export const MOODS: readonly MoodSpec[] = [
  { id: 'idle', name: 'Idle', chat: 'All ears! What are we building today?' },
  { id: 'happy', name: 'Happy', chat: 'Yay! Every single check passed cleanly!' },
  { id: 'excited', name: 'Excited', chat: 'Ooh, this layout is going to look so cozy!' },
  { id: 'laughing', name: 'Laughing', chat: 'Hehe, okay that squish bounce was too good.' },
  { id: 'curious', name: 'Curious', chat: 'Ooh — have you tried Cloudlet with the Bow?' },
  { id: 'thinking', name: 'Thinking', chat: 'Thinking softly through the next step...' },
  { id: 'speaking', name: 'Speaking', chat: 'Try turning on Mic mode and saying hi to me!' },
  { id: 'listening', name: 'Listening', chat: 'Listening closely. Tell me what feels off.' },
  { id: 'surprised', name: 'Surprised', chat: 'Whoa! That built in 180 milliseconds!' },
  { id: 'shy', name: 'Shy', chat: 'Oh... you really want to squeeze me?' },
  { id: 'proud', name: 'Proud', chat: 'Soft, readable, and crisp at 20px and 320px.' },
  { id: 'suspicious', name: 'Suspicious', chat: 'Hold on... did someone sneak in plastic gloss?' },
  { id: 'confused', name: 'Confused', chat: 'Wait, why did line 42 return undefined again?' },
  { id: 'sad', name: 'Sad', chat: 'Aw, the build timed out... we can fix it though.' },
  { id: 'error', name: 'Error', chat: 'Whoa, dizzy! Click me for a comfort boop.' },
  { id: 'sleepy', name: 'Sleepy', chat: 'zZz... napping softly on the studio desk...' },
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

export const BROW_MOODS: ReadonlySet<MoodKey> = new Set([
  'curious',
  'thinking',
  'suspicious',
  'confused',
  'sad',
  'proud',
]);

export const BROW_PATHS: Partial<Record<MoodKey, readonly [string, string]>> = {
  curious: ['M 93 126 Q 103 120 113 126', 'M 167 132 Q 177 130 186 133'],
  thinking: ['M 94 132 Q 103 130 112 133', 'M 167 125 Q 177 120 187 126'],
  proud: ['M 94 130 Q 103 125 112 131', 'M 168 131 Q 177 125 186 130'],
  suspicious: ['M 91 135 L 115 137', 'M 165 137 L 189 135'],
  confused: ['M 94 128 L 112 134', 'M 167 126 Q 177 121 187 128'],
  sad: ['M 94 134 Q 103 130 112 126', 'M 168 126 Q 177 130 186 134'],
};

export const CAT_SMILE_PATH = 'M 131 158 Q 135.5 163 140 158 Q 144.5 163 149 158';
export const SWEET_SMILE_PATH = 'M 133 158 Q 140 164.5 147 158';

export function getMouthLinePath(mood: MoodKey, defaultSmile: 'sweet' | 'cat'): string {
  const idle = defaultSmile === 'cat' ? CAT_SMILE_PATH : SWEET_SMILE_PATH;
  switch (mood) {
    case 'idle':
      return idle;
    case 'curious':
      return 'M 136.5 160 A 3.5 3.5 0 1 0 143.5 160 A 3.5 3.5 0 1 0 136.5 160';
    case 'thinking':
      return 'M 134 160 Q 137 157 140 160 Q 143 163 146 160';
    case 'listening':
      return SWEET_SMILE_PATH;
    case 'shy':
      return CAT_SMILE_PATH;
    case 'proud':
      return 'M 132 158 Q 140 164.5 149 156';
    case 'suspicious':
      return 'M 133 160 L 147 159';
    case 'confused':
      return 'M 133 161 Q 136.5 157 140 161 Q 143.5 164 147 159';
    case 'sad':
      return 'M 134 163 Q 140 157 146 163';
    case 'error':
      return 'M 132 161 Q 136 156 140 161 Q 144 165 148 161';
    case 'sleepy':
      return 'M 136.8 160 A 3.2 2.6 0 1 0 143.2 160 A 3.2 2.6 0 1 0 136.8 160';
    default:
      return SWEET_SMILE_PATH;
  }
}
