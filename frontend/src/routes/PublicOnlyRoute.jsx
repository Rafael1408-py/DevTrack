import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/** Login e cadastro: quem já está autenticado vai direto para o dashboard. */
export default function PublicOnlyRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="screen-center">Carregando...</div>;
  }

  return user ? <Navigate to="/" replace /> : <Outlet />;
}
