// labelKey — ключ перекладу, текст береться через t() під час рендеру
const NAV_ITEMS = [
  { to: "/", labelKey: "nav.overview" },
  { to: "/accounts", labelKey: "nav.accounts" },
  { to: "/transactions", labelKey: "nav.transactions" },
  { to: "/categories", labelKey: "nav.categories" },
  { to: "/invitations", labelKey: "nav.invitations" },
  { to: "/settings", labelKey: "nav.settings" },
] as const;

export { NAV_ITEMS };
