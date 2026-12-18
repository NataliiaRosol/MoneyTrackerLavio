import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient, restoreSession } from "@/shared/api";
// package.json оголошує sideEffects: модуль, з якого нічого не використано, збірка викидає.
// Новий імпорт лише заради побічного ефекту (як цей i18n) треба додати в той список, інакше він зникне з білда
import "@/shared/i18n";
import "@/shared/theme";
import "./index.css";
import App from "./App.tsx";

// відновлюємо сесію з refresh cookie: статус стане "authenticated", "guest" або "unavailable"
void restoreSession();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
