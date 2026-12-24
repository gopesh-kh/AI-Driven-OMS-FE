export const VALIDATION_RULES = {
  usernameMinLength: 3,
  usernameMaxLength: 64,
  emailMaxLength: 256,
  passwordMinLength: 12,
  passwordMaxLength: 256,
  tokenMaxLength: 2048,
  usernamePattern: /^[a-zA-Z0-9._-]+$/,
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  uppercasePattern: /[A-Z]/,
  lowercasePattern: /[a-z]/,
  digitPattern: /[0-9]/,
  symbolPattern: /[^a-zA-Z0-9]/,
} as const

export const VALIDATION_MESSAGES = {
  usernameRequired: 'Username is required.',
  usernameLength: 'Username must be between 3 and 64 characters.',
  usernameFormat: 'Username may contain only letters, numbers, dots, underscores and hyphens.',
  emailRequired: 'Email address is required.',
  emailInvalid: 'Enter a valid email address.',
  emailLength: 'Email address must be 256 characters or fewer.',
  passwordRequired: 'Password is required.',
  passwordLength: 'Password must be at least 12 characters.',
  passwordComplexity: 'Password must include uppercase, lowercase, a number and a symbol.',
  tokenRequired: 'Reset token is required.',
  tokenLength: 'Reset token is too long.',
  fixHighlightedFields: 'Please fix the highlighted fields and try again.',
} as const
