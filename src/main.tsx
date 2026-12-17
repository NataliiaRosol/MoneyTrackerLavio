import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient, restoreSession } from "@/shared/api";
import "@/shared/i18n";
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
