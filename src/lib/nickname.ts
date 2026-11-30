export const NICKNAME_MAX_LENGTH = 50;

// Mirrors the backend profile update rule (UserUpdateDto: ^[a-zA-Z0-9 ]+$).
// Registration uses the same rule, so a new name can always be saved again.
const NICKNAME_PATTERN = /^[A-Za-z0-9 ]+$/;

export function validateNickname(value: string): string | null {
  const nickname = value.trim();
  if (!nickname) return "This field is required.";
  if (nickname.length > NICKNAME_MAX_LENGTH)
    return `Use at most ${NICKNAME_MAX_LENGTH} characters.`;
  if (!NICKNAME_PATTERN.test(nickname))
    return "Use only Latin letters, digits and spaces.";
  return null;
}
