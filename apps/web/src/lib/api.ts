import type { GameEvent, UserProfile } from "@bfg/shared";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(path: string, token: string | null, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const base = import.meta.env.VITE_API_BASE_URL ?? "";
  let response: Response;
  try {
    response = await fetch(`${base}${path}`, { ...init, headers });
  } catch {
    throw new ApiError("Cannot reach the game server. Start it with npm run dev.", 0, null);
  }
  const body = (await response.json().catch(() => null)) as { error?: unknown } | null;
  if (!response.ok) {
    const message = body && typeof body.error === "string" ? body.error : `Request failed (${response.status}).`;
    throw new ApiError(message, response.status, body);
  }
  return body as T;
}

export interface ActionResponse {
  ok: true;
  changed: boolean;
  profile: UserProfile;
  events: GameEvent[];
}
