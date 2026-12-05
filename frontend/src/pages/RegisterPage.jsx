import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getErrorMessage } from "../services/api.js";
import AuthShell from "../components/AuthShell.jsx";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirm) {
      setError("As senhas não conferem.");
      return;
    }

    setSubmitting(true);
    try {
      await register(form.name, form.email, form.password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Não foi possível criar a conta."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Crie sua conta"
      subtitle="Leva menos de um minuto."
      footer={
        <>
          Já tem uma conta? <Link to="/login">Entrar</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="form">
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <label className="field">
          <span>Nome</span>
          <input type="text" name="name" value={form.name} onChange={handleChange} maxLength={100} autoComplete="name" required autoFocus />
        </label>

        <label className="field">
          <span>E-mail</span>
          <input type="email" name="email" value={form.email} onChange={handleChange} autoComplete="email" required />
        </label>

        <label className="field">
          <span>Senha</span>
          <input type="password" name="password" value={form.password} onChange={handleChange} minLength={8} maxLength={72} autoComplete="new-password" required />
          <small className="hint">Mínimo de 8 caracteres.</small>
        </label>

        <label className="field">
          <span>Confirmar senha</span>
          <input type="password" name="confirm" value={form.confirm} onChange={handleChange} autoComplete="new-password" required />
        </label>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? "Criando conta..." : "Criar conta"}
        </button>
      </form>
    </AuthShell>
  );
}
