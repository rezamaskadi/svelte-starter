/**
 * Performs a basic structural validation of an email address string.
 * It checks for the presence of the '@' symbol, valid characters,
 * and a domain structure (e.g., domain.tld).
 * * @param email The email string to validate.
 * @returns True if the email format is valid, false otherwise.
 */
export function isValidEmail(email: string | null | undefined): boolean {
  // 1. Initial Type/Null Check
  // We check for null/undefined/non-string values immediately.
  if (!email || typeof email !== "string") {
    return false;
  }

  // 2. Define the Regex Pattern
  // This pattern checks for:
  // - Starts with one or more non-whitespace, non-'@' characters (local part)
  // - Followed by the '@' symbol
  // - Followed by one or more non-whitespace, non-'@' characters (domain name)
  // - Followed by a literal dot
  // - Ends with one or more non-whitespace, non-'@' characters (TLD)
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // 3. Test the Regex
  // Convert to lowercase before testing to ensure case-insensitivity consistency.
  return emailRegex.test(email.toLowerCase());
}
