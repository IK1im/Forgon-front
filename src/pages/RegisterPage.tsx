import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ApiError } from '../api/client';
import { useAuthStore } from '../auth/store';
import { PasswordField } from '../components/PasswordField';

export function RegisterPage() {
  const register = useAuthStore((s) => s.register);
  const token = useAuthStore((s) => s.token);
  const loading = useAuthStore((s) => s.loading);
  const navigate = useNavigate();

  const [loginValue, setLoginValue] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (token) {
    return <Navigate to="/" replace />;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await register({
        login: loginValue.trim(),
        username: username.trim(),
        email: email.trim(),
        password,
      });
      navigate('/', { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Не удалось зарегистрироваться',
      );
    }
  }

  return (
    <div className="auth-page">
      <Link to="/" className="auth-back-link">
        <span aria-hidden="true">←</span> На главную
      </Link>
      <form
        className="auth-card"
        onSubmit={onSubmit}
        data-testid="register-form"
      >
        <Link to="/" className="brand" data-testid="brand">
          For<span>gon</span>
        </Link>
        <h1>Регистрация</h1>
        <p className="auth-lead">
          Создайте аккаунт и собирайте свою игровую коллекцию.
        </p>
        {error && (
          <div className="error-banner" data-testid="auth-error">
            {error}
          </div>
        )}
        <div className="field">
          <label htmlFor="reg-login">Логин</label>
          <input
            id="reg-login"
            value={loginValue}
            onChange={(e) => setLoginValue(e.target.value)}
            required
            data-testid="register-login"
          />
        </div>
        <div className="field">
          <label htmlFor="reg-username">Отображаемое имя</label>
          <input
            id="reg-username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            data-testid="register-username"
          />
        </div>
        <div className="field">
          <label htmlFor="reg-email">Email</label>
          <input
            id="reg-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            data-testid="register-email"
          />
        </div>
        <PasswordField
          id="reg-password"
          value={password}
          onChange={setPassword}
          required
          minLength={6}
          autoComplete="new-password"
          data-testid="register-password"
        />
        <button
          className="btn btn-primary"
          type="submit"
          disabled={loading}
          data-testid="register-submit"
          style={{ width: '100%' }}
        >
          {loading ? 'Создаём…' : 'Создать аккаунт'}
        </button>
        <p className="auth-footer">
          Уже есть аккаунт?{' '}
          <Link to="/login" className="auth-link">
            Войти
          </Link>
        </p>
      </form>
    </div>
  );
}
