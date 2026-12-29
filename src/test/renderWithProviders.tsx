import type { ReactElement } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

type RenderOptions = {
  // адреса, на якій відкривається застосунок
  initialEntry?: string;
};

// клієнт новий на кожен рендер, щоб кеш не переходив між тестами;
// без retry помилка запиту приходить одразу, а не після кількох повторів
export function renderWithProviders(
  ui: ReactElement,
  { initialEntry = "/" }: RenderOptions = {},
) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return {
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[initialEntry]}>{ui}</MemoryRouter>
      </QueryClientProvider>,
    ),
  };
}
