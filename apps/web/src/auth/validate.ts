export function validateSignUp(input: { displayName: string; email: string; password: string }): string | null {
  if (input.displayName.trim().length < 2 || input.displayName.trim().length > 24) {
    return "Use a display name between 2 and 24 characters.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    return "Enter a valid email address.";
  }
  if (input.password.length < 8) {
    return "Use at least 8 characters.";
  }
  return null;
}

export function validateSignIn(input: { email: string; password: string }): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    return "Enter a valid email address.";
  }
  if (input.password.length < 8) {
    return "Use at least 8 characters.";
  }
  return null;
}

export function authErrorMessage(error: unknown): string {
  const code =
    typeof error === "object" && error && "code" in error ? String((error as { code: unknown }).code) : "";
  if (code === "auth/email-already-in-use") return "That email is already registered on this game platform.";
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "Email or password does not match.";
  }
  if (code === "auth/invalid-email") return "Enter a valid email address.";
  if (code === "auth/weak-password") return "Use at least 8 characters.";
  if (code === "auth/network-request-failed" || code === "auth/emulator-config-failed") {
    return "Cannot reach Firebase Auth. Start the emulators with npm run emulators.";
  }
  return "Sign-in failed. Start the Firebase emulators, then try again.";
}
