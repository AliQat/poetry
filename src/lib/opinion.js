const LEVELS = {
  adore: 'adore', love: 'adore',
  'really like': 'really-like',
  like: 'like',
  acquaintance: 'acquaintance',
  neutral: 'neutral',
  dislike: 'dislike',
  abhor: 'abhor', abhore: 'abhor', hate: 'abhor', despise: 'abhor',
};

export const opinionLevel = (value) => LEVELS[value?.trim().toLowerCase()] ?? 'neutral';
