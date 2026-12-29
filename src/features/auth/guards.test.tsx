import { act, screen } from "@testing-library/react";
import { Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useSession } from "@/shared/api";
import i18n from "@/shared/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
import { authApi, type User } from "./auth.api";
import { GuestOnly, RequireAuth, UnverifiedOnly } from "./guards";

const verifiedUser = {
  id: "user-1",
  emailVerifiedAt: "2026-01-01T00:00:00.000Z",
} as User;
const unverifiedUser = { ...verifiedUser, emailVerifiedAt: null };

// показує, куди привів guard і яку адресу він запамʼятав для повернення після входу
function LocationProbe() {
  const { pathname, search, state } = useLocation();
  const from = (state as { from?: Location } | null)?.from;
  return (
    <>
      <p data-testid="location">{pathname + search}</p>
      <p data-testid="from">{from ? from.pathname + from.search : ""}</p>
    </>
  );
}

// ті самі guards на тих самих адресах, що і в App.tsx, але із заглушками замість сторінок
function renderAt(initialEntry: string) {
  return renderWithProviders(
    <>
      <LocationProbe />
      <Routes>
        <Route element={<GuestOnly />}>
          <Route path="/login" element={<h1>Login page</h1>} />
        </Route>
        <Route element={<UnverifiedOnly />}>
          <Route path="/check-email" element={<h1>Check email page</h1>} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route path="/" element={<h1>Home page</h1>} />
          <Route path="/transactions" element={<h1>Transactions page</h1>} />
        </Route>
      </Routes>
    </>,
    { initialEntry },
  );
}

const findPage = (name: string) => screen.findByRole("heading", { name });
const expectLocation = (path: string) =>
  expect(screen.getByTestId("location").textContent).toBe(path);
const expectNoPage = () =>
  expect(
    screen.queryByRole("heading", { name: /page$/ }),
  ).not.toBeInTheDocument();
const expectLoader = () =>
  expect(
    screen.getByRole("status", { name: i18n.t("common.loading") }),
  ).toBeInTheDocument();
const expectSessionUnavailable = () =>
  expect(
    screen.getByText(i18n.t("sessionUnavailable.title")),
  ).toBeInTheDocument();

const logIn = () => useSession.getState().setAccessToken("token");
const logOut = () => useSession.getState().clear();

const getMe = vi.spyOn(authApi, "me");

beforeEach(() => {
  // стор глобальний, тож кожен тест починає зі стану "pending", як при старті застосунку
  useSession.setState(useSession.getInitialState(), true);
  getMe.mockReset().mockResolvedValue(verifiedUser);
});

describe.each(["/transactions", "/login", "/check-email"])(
  "спільне для всіх guards: %s",
  (path) => {
    it("показує лоадер, поки сесія перевіряється", () => {
      renderAt(path);

      expectLoader();
      expectNoPage();
      expectLocation(path);
      expect(getMe).not.toHaveBeenCalled();
    });

    it("пропонує повторити, якщо сервер недоступний, і нікуди не переадресовує", () => {
      useSession.getState().markUnavailable();
      renderAt(path);

      expectSessionUnavailable();
      expectNoPage();
      expectLocation(path);
    });
  },
);

describe("RequireAuth", () => {
  it("відправляє гостя на /login і запамʼятовує, куди він ішов", async () => {
    logOut();
    renderAt("/transactions?page=2");

    expect(await findPage("Login page")).toBeInTheDocument();
    expect(screen.getByTestId("from").textContent).toBe("/transactions?page=2");
  });

  it("показує лоадер, поки вантажиться юзер", () => {
    getMe.mockReturnValue(new Promise(() => {}));
    logIn();
    renderAt("/transactions");

    expectLoader();
    expectNoPage();
  });

  it("пускає юзера з підтвердженою поштою", async () => {
    logIn();
    renderAt("/transactions");

    expect(await findPage("Transactions page")).toBeInTheDocument();
  });

  it("відправляє юзера з непідтвердженою поштою на /check-email", async () => {
    getMe.mockResolvedValue(unverifiedUser);
    logIn();
    renderAt("/transactions");

    expect(await findPage("Check email page")).toBeInTheDocument();
  });

  it("пускає далі, якщо /me впав", async () => {
    getMe.mockRejectedValue(new Error("500"));
    logIn();
    renderAt("/transactions");

    expect(await findPage("Transactions page")).toBeInTheDocument();
  });

  it("відправляє на /login, якщо сесія завершилася на відкритій сторінці", async () => {
    logIn();
    renderAt("/transactions");
    await findPage("Transactions page");

    act(logOut);

    expect(await findPage("Login page")).toBeInTheDocument();
  });
});

describe("GuestOnly", () => {
  it("пускає гостя", async () => {
    logOut();
    renderAt("/login");

    expect(await findPage("Login page")).toBeInTheDocument();
  });

  it("відправляє залогіненого юзера на головну", async () => {
    logIn();
    renderAt("/login");

    expect(await findPage("Home page")).toBeInTheDocument();
  });

  it("після входу повертає на сторінку, з якої юзера відправили на /login", async () => {
    logOut();
    renderAt("/transactions?page=2");
    await findPage("Login page");

    act(logIn);

    expect(await findPage("Transactions page")).toBeInTheDocument();
    expectLocation("/transactions?page=2");
  });
});

describe("UnverifiedOnly", () => {
  it("відправляє гостя на /login", async () => {
    logOut();
    renderAt("/check-email");

    expect(await findPage("Login page")).toBeInTheDocument();
  });

  it("показує лоадер, поки вантажиться юзер", () => {
    getMe.mockReturnValue(new Promise(() => {}));
    logIn();
    renderAt("/check-email");

    expectLoader();
    expectNoPage();
  });

  it("пускає юзера з непідтвердженою поштою", async () => {
    getMe.mockResolvedValue(unverifiedUser);
    logIn();
    renderAt("/check-email");

    expect(await findPage("Check email page")).toBeInTheDocument();
  });

  it("відправляє юзера з підтвердженою поштою на головну", async () => {
    logIn();
    renderAt("/check-email");

    expect(await findPage("Home page")).toBeInTheDocument();
  });

  it("відправляє на головну, якщо /me впав", async () => {
    getMe.mockRejectedValue(new Error("500"));
    logIn();
    renderAt("/check-email");

    expect(await findPage("Home page")).toBeInTheDocument();
  });
});
