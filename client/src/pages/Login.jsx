import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../lib/api';
import useAuth from '../hooks/useAuth';
import Button from '../components/ui/Button';
import Brand from '../components/layout/Brand';
import { getErrorMessage } from '../lib/errors';
import { isValidEmail } from '../lib/validate';

const Login = () => {
  const { setAuth } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const next = {};
    const email = form.email.trim();
    if (!email) next.email = 'Email is required';
    else if (!isValidEmail(email)) next.email = 'Enter a valid email address';

    if (!form.password) next.password = 'Password is required';
    else if (form.password.length > 72) next.password = 'Password must be 72 characters or fewer';

    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/login', {
        email: form.email.trim(),
        password: form.password,
      });
      setAuth(data.user, data.token);
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}`);
      navigate('/dashboard');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not sign you in'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth__card">
        <Link to="/" className="auth__logo" aria-label="Unify home">
          <Brand size="sm" />
        </Link>
        <h1 className="auth__title">Welcome back</h1>
        <p className="auth__subtitle">Sign in to keep discovering the hidden gems near you.</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label className="form-field__label" htmlFor="login-email">
              Email
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              className={`input ${errors.email ? 'input--error' : ''}`.trim()}
              value={form.email}
              onChange={handleChange}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
            />
            {errors.email && (
              <span className="form-field__error" id="login-email-error">
                {errors.email}
              </span>
            )}
          </div>

          <div className="form-field">
            <label className="form-field__label" htmlFor="login-password">
              Password
            </label>
            <div className="field-with-toggle">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                className={`input ${errors.password ? 'input--error' : ''}`.trim()}
                value={form.password}
                onChange={handleChange}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'login-password-error' : undefined}
              />
              <button
                type="button"
                className="field-toggle"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((value) => !value)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.password && (
              <span className="form-field__error" id="login-password-error">
                {errors.password}
              </span>
            )}
          </div>

          <Button type="submit" size="lg" loading={submitting} className="auth__submit">
            Sign in
          </Button>
        </form>

        <div className="auth__roles">
          <p>
            <strong>Buyers</strong> browse shops and order from local makers.
          </p>
          <p>
            <strong>Sellers / Vendors</strong> open a shop and list their own products.
          </p>
        </div>

        <p className="auth__switch">
          New to Unify? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
