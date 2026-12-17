
const OUT_OF_SCOPE_PATTERNS = [
  /\b(write|generate|debug|fix|explain|review|build|create)\s+(me\s+)?(some\s+)?(a\s+)?(python|javascript|typescript|java|c\+\+|c#|react|next\.?js|node\.?js)?\s*(code|program|script|function|component|api|website|app)\b/i,

  /\b(python|javascript|typescript|react|next\.?js|node\.?js|java|c\+\+)\s+(tutorial|programming|code|error|bug)\b/i,

  /\b(solve|explain|answer)\s+(this\s+)?(math|mathematics|physics|chemistry|biology)\s+(problem|question|equation|assignment)\b/i,

  /\b(homework|school assignment|exam preparation|study notes)\b/i,

  /\b(recommend|suggest)\s+(me\s+)?(a\s+)?(movie|film|anime|tv show|video game|game)\b/i,

  /\b(recipe|cooking instructions|workout plan|gym routine)\b/i,

  /\b(write|compose)\s+(me\s+)?(a\s+)?(song|poem|fictional story|fantasy story)\b/i,
];

export function isClearlyOutOfScope(message: string): boolean {
  const normalizedMessage = message.trim();

  return OUT_OF_SCOPE_PATTERNS.some((pattern) =>
    pattern.test(normalizedMessage)
  );
}
