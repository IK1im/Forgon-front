import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ApiError } from '../api/client';
import { useAuthStore } from '../auth/store';
import { PasswordField } from '../components/PasswordField';

export function LoginPage() {
  const login = useAuthStore((s) => s.login);
  const token = useAuthStore((s) => s.token);
  const loading = useAuthStore((s) => s.loading);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/';

  const [loginValue, setLoginValue] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (token) {
    return <Navigate to={from} replace />;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await login(loginValue.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось войти');
    }
  }

  return (
    <div className="auth-page">
      <Link to="/" className="auth-back-link">
        <span aria-hidden="true">←</span> На главную
      </Link>
      <form className="auth-card" onSubmit={onSubmit} data-testid="login-form">
        <Link to="/" className="brand" data-testid="brand">
          For<span>gon</span>
        </Link>
        <h1>Вход</h1>
        <p className="auth-lead">
          Войдите, чтобы управлять библиотекой и подборками.
        </p>
        {error && (
          <div className="error-banner" data-testid="auth-error">
            {error}
          </div>
        )}
        <div className="field">
          <label htmlFor="login">Логин</label>
          <input
            id="login"
            name="login"
            value={loginValue}
            onChange={(e) => setLoginValue(e.target.value)}
            required
            autoComplete="username"
            data-testid="login-input"
          />
        </div>
        <PasswordField
          id="password"
          value={password}
          onChange={setPassword}
          required
          data-testid="password-input"
        />
        <button
          className="btn btn-primary"
          type="submit"
          disabled={loading}
          data-testid="login-submit"
          style={{ width: '100%' }}
        >
          {loading ? 'Входим…' : 'Войти'}
        </button>
        <p className="auth-footer">
          Нет аккаунта?{' '}
          <Link to="/register" className="auth-link">
            Зарегистрироваться
          </Link>
        </p>
      </form>
    </div>
  );
}
