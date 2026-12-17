import { useLocation, useNavigate } from "react-router-dom";

// назад туди, звідки прийшли (рахунок, огляд…); якщо сторінку відкрили за посиланням,
// історії в застосунку немає — тоді на fallback
export function useGoBack(fallback: string) {
  const navigate = useNavigate();
  const location = useLocation();

  return () => {
    if (location.key === "default") navigate(fallback, { replace: true });
    else navigate(-1);
  };
}
