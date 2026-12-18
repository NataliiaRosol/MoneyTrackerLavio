import type { ComponentType } from "react";
import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from "react-router-dom";
import { GuestOnly, RequireAuth, UnverifiedOnly } from "./features/auth";
import { Loader } from "./shared/ui";
// без lazy: ErrorPage має показатися й тоді, коли чанк сторінки не завантажився
import NotFoundPage from "./pages/NotFoundPage";
import ErrorPage from "./pages/ErrorPage";

// сторінки експортують компонент як default, а lazy роутера чекає поле Component.
// Кожен import() — окремий чанк, тож юзер вантажить лише код відкритих сторінок
function page(load: () => Promise<{ default: ComponentType }>) {
  return async () => ({ Component: (await load()).default });
}

// data router замість <BrowserRouter>: тільки в ньому працює errorElement.
// Роутер вантажить чанки всіх маршрутів, що збіглися, паралельно; при першому відкритті
// він показує hydrateFallbackElement, а при переході лишає попередню сторінку, доки чанк не прийде
const router = createBrowserRouter(
  createRoutesFromElements(
    <Route
      errorElement={<ErrorPage />}
      hydrateFallbackElement={<Loader fullScreen />}
    >
      <Route lazy={page(() => import("./pages/auth/AuthLayout"))}>
        <Route element={<GuestOnly />}>
          <Route
            path="/login"
            lazy={page(() => import("./pages/auth/LoginPage"))}
          />
          <Route
            path="/register"
            lazy={page(() => import("./pages/auth/RegisterPage"))}
          />
          <Route
            path="/forgot-password"
            lazy={page(() => import("./pages/auth/ForgotPasswordPage"))}
          />
        </Route>
        <Route element={<UnverifiedOnly />}>
          <Route
            path="/check-email"
            lazy={page(() => import("./pages/auth/CheckEmailPage"))}
          />
        </Route>
        {/* публічна: посилання з листа можуть відкрити на пристрої без сесії */}
        <Route
          path="/verify-email"
          lazy={page(() => import("./pages/auth/VerifyEmailPage"))}
        />
        <Route
          path="/reset-password"
          lazy={page(() => import("./pages/auth/ResetPasswordPage"))}
        />
      </Route>

      <Route element={<RequireAuth />}>
        <Route lazy={page(() => import("./pages/AppLayout"))}>
          <Route path="/" lazy={page(() => import("./pages/HomePage"))} />
          <Route
            path="/accounts"
            lazy={page(() => import("./pages/AccountsPage"))}
          />
          <Route
            path="/accounts/:accountId"
            lazy={page(() => import("./pages/AccountDetailsPage"))}
          />
          <Route
            path="/transactions"
            lazy={page(() => import("./pages/TransactionsPage"))}
          />
          <Route
            path="/transactions/new"
            lazy={page(() => import("./pages/NewTransactionPage"))}
          />
          <Route
            path="/transactions/:transactionId"
            lazy={page(() => import("./pages/TransactionDetailsPage"))}
          />
          <Route
            path="/transactions/:transactionId/edit"
            lazy={page(() => import("./pages/EditTransactionPage"))}
          />
          <Route
            path="/categories"
            lazy={page(() => import("./pages/CategoriesPage"))}
          />
          <Route
            path="/invitations"
            lazy={page(() => import("./pages/InvitationsPage"))}
          />
          <Route
            path="/settings"
            lazy={page(() => import("./pages/SettingsPage"))}
          />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Route>,
  ),
);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
