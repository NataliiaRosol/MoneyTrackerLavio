import { create } from "zustand";

// unavailable — при старті не вдалося перевірити сесію (немає мережі, 5xx): чи є вхід, ще невідомо
type SessionStatus = "pending" | "authenticated" | "guest" | "unavailable";

type SessionState = {
  accessToken: string | null;
  status: SessionStatus;
  setAccessToken: (accessToken: string) => void;
  clear: () => void;
  markUnavailable: () => void;
};

// access token живе тільки в пам'яті, refresh token — у httpOnly cookie, яку браузер шле сам
export const useSession = create<SessionState>()((set) => ({
  accessToken: null,
  status: "pending",
  setAccessToken: (accessToken) =>
    set({ accessToken, status: "authenticated" }),
  clear: () => set({ accessToken: null, status: "guest" }),
  markUnavailable: () => set({ status: "unavailable" }),
}));
