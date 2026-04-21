export const Colors = {
  BG_DEEP: '#0B1537',
  BG_CARD: '#111C44',
  BG_ELEVATED: '#1A204A',
  INK: '#FFFFFF',
  INK_2: '#A0AEC0',
  INK_3: '#718096',
  LINE: 'rgba(255,255,255,0.08)',
  LINE_2: 'rgba(255,255,255,0.14)',
  CYAN: '#01B5EC',
  BLUE: '#0075FF',
  PURPLE: '#582CFF',
  PINK: '#FF0080',
  GREEN: '#01B574',
  RED: '#E31A1A',
  AMBER: '#FFB547',
} as const;

export const Gradients = {
  primary: ['#0075FF', '#582CFF'] as [string, string],
  pink: ['#FF0080', '#7928CA'] as [string, string],
  green: ['#01B574', '#01B5EC'] as [string, string],
  amber: ['#FFB547', '#FF0080'] as [string, string],
};
