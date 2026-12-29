import { delay, http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";
import { api, restoreSession } from "./client";
import { useSession } from "./session.store";

const OLD_TOKEN = "old-token";
const NEW_TOKEN = "new-token";

const server = setupServer();

// запити, що дійшли до «бекенду», у порядку надходження: "GET /api/accounts"
let requests: string[] = [];
const countRequests = (request: string) =>
  requests.filter((item) => item === request).length;
const REFRESH = "POST /api/auth/refresh";

server.events.on("request:start", ({ request }) => {
  requests.push(`${request.method} ${new URL(request.url).pathname}`);
});

const unauthorized = () => new HttpResponse(null, { status: 401 });

// віддає дані лише з новим токеном, а зі старим чи без нього — 401
const protectedRoute = (path: string) =>
  http.get(path, ({ request }) =>
    request.headers.get("Authorization") === `Bearer ${NEW_TOKEN}`
      ? HttpResponse.json({ success: true, data: path })
      : unauthorized(),
  );

const refreshSucceeds = () =>
  http.post("/api/auth/refresh", () =>
    HttpResponse.json({ success: true, data: { accessToken: NEW_TOKEN } }),
  );

const refreshFails = (status: number) =>
  http.post("/api/auth/refresh", () => new HttpResponse(null, { status }));

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));

beforeEach(() => {
  requests = [];
  useSession.setState(useSession.getInitialState(), true);
});

afterEach(() => {
  server.resetHandlers();
  localStorage.clear();
});

afterAll(() => server.close());

describe("заголовки запиту", () => {
  // повертає заголовки, з якими запит дійшов до бекенду
  async function sendAndGetHeaders() {
    let headers = new Headers();
    server.use(
      http.get("/api/accounts", ({ request }) => {
        headers = request.headers;
        return HttpResponse.json({ success: true, data: [] });
      }),
    );
    await api.get("/accounts");
    return headers;
  }

  it("додає access token із сесії", async () => {
    useSession.getState().setAccessToken(NEW_TOKEN);

    const headers = await sendAndGetHeaders();

    expect(headers.get("Authorization")).toBe(`Bearer ${NEW_TOKEN}`);
  });

  it("не додає Authorization без токена", async () => {
    const headers = await sendAndGetHeaders();

    expect(headers.has("Authorization")).toBe(false);
  });

  it.each(["uk", "en"])("передає вибрану мову: %s", async (language) => {
    localStorage.setItem("lang", language);

    const headers = await sendAndGetHeaders();

    expect(headers.get("Accept-Language")).toBe(language);
  });
});

describe("оновлення токена після 401", () => {
  beforeEach(() => {
    useSession.getState().setAccessToken(OLD_TOKEN);
  });

  it("оновлює токен і повторює запит", async () => {
    server.use(protectedRoute("/api/accounts"), refreshSucceeds());

    const { data } = await api.get("/accounts");

    expect(data.data).toBe("/api/accounts");
    expect(requests).toEqual([
      "GET /api/accounts",
      REFRESH,
      "GET /api/accounts",
    ]);
    expect(useSession.getState()).toMatchObject({
      accessToken: NEW_TOKEN,
      status: "authenticated",
    });
  });

  // бекенд ротує refresh token: другий паралельний refresh пішов би вже з відкликаним
  it("на кілька паралельних 401 робить лише один refresh", async () => {
    const paths = ["/accounts", "/categories", "/transactions"];
    server.use(
      ...paths.map((path) => protectedRoute(`/api${path}`)),
      http.post("/api/auth/refresh", async () => {
        // тримаємо refresh відкритим, щоб за цей час прийшли всі 401
        await delay(100);
        return HttpResponse.json({
          success: true,
          data: { accessToken: NEW_TOKEN },
        });
      }),
    );

    const responses = await Promise.all(paths.map((path) => api.get(path)));

    expect(countRequests(REFRESH)).toBe(1);
    expect(responses.map(({ data }) => data.data)).toEqual([
      "/api/accounts",
      "/api/categories",
      "/api/transactions",
    ]);
    // кожен запит пішов двічі: зі старим токеном і з новим
    for (const path of paths) {
      expect(countRequests(`GET /api${path}`)).toBe(2);
    }
  });

  it("якщо спільний refresh відхилено, падають усі запити, а refresh лишається один", async () => {
    server.use(
      protectedRoute("/api/accounts"),
      protectedRoute("/api/categories"),
      http.post("/api/auth/refresh", async () => {
        await delay(100);
        return unauthorized();
      }),
    );

    const results = await Promise.allSettled([
      api.get("/accounts"),
      api.get("/categories"),
    ]);

    expect(results.map(({ status }) => status)).toEqual([
      "rejected",
      "rejected",
    ]);
    expect(countRequests(REFRESH)).toBe(1);
    expect(useSession.getState().status).toBe("guest");
  });

  it("наступний 401 запускає новий refresh, а не бере старий результат", async () => {
    server.use(protectedRoute("/api/accounts"), refreshSucceeds());
    await api.get("/accounts");

    useSession.getState().setAccessToken(OLD_TOKEN);
    await api.get("/accounts");

    expect(countRequests(REFRESH)).toBe(2);
  });

  it("не зациклюється, якщо і з новим токеном приходить 401", async () => {
    server.use(http.get("/api/accounts", unauthorized), refreshSucceeds());

    await expect(api.get("/accounts")).rejects.toMatchObject({
      response: { status: 401 },
    });
    expect(countRequests(REFRESH)).toBe(1);
    expect(countRequests("GET /api/accounts")).toBe(2);
  });

  it.each([400, 403, 404, 500])("не робить refresh на %i", async (status) => {
    server.use(
      http.get("/api/accounts", () => new HttpResponse(null, { status })),
    );

    await expect(api.get("/accounts")).rejects.toMatchObject({
      response: { status },
    });
    expect(countRequests(REFRESH)).toBe(0);
  });

  it.each(["/auth/login", "/auth/register", "/auth/demo", "/auth/logout"])(
    "не робить refresh, коли 401 повернув %s",
    async (path) => {
      server.use(http.post(`/api${path}`, unauthorized));

      await expect(api.post(path)).rejects.toMatchObject({
        response: { status: 401 },
      });
      expect(countRequests(REFRESH)).toBe(0);
    },
  );

  it.each([401, 403])(
    "завершує сесію, якщо refresh відхилено з %i",
    async (status) => {
      server.use(protectedRoute("/api/accounts"), refreshFails(status));

      await expect(api.get("/accounts")).rejects.toThrow();

      expect(useSession.getState()).toMatchObject({
        accessToken: null,
        status: "guest",
      });
    },
  );

  it("не завершує сесію, якщо refresh упав через збій сервера", async () => {
    server.use(protectedRoute("/api/accounts"), refreshFails(500));

    await expect(api.get("/accounts")).rejects.toThrow();

    expect(useSession.getState().status).toBe("authenticated");
  });
});

describe("restoreSession", () => {
  it("відновлює сесію з refresh cookie", async () => {
    server.use(refreshSucceeds());

    await restoreSession();

    expect(useSession.getState()).toMatchObject({
      accessToken: NEW_TOKEN,
      status: "authenticated",
    });
  });

  it.each([401, 403])("на %i робить юзера гостем", async (status) => {
    server.use(refreshFails(status));

    await restoreSession();

    expect(useSession.getState().status).toBe("guest");
  });

  it("на 500 позначає сесію недоступною", async () => {
    server.use(refreshFails(500));

    await restoreSession();

    expect(useSession.getState().status).toBe("unavailable");
  });

  it("без мережі позначає сесію недоступною", async () => {
    server.use(http.post("/api/auth/refresh", () => HttpResponse.error()));

    await restoreSession();

    expect(useSession.getState().status).toBe("unavailable");
  });
});
