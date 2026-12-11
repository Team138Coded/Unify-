import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../lib/api';
import useAuth from '../hooks/useAuth';
import Button from '../components/ui/Button';
import Brand from '../components/layout/Brand';
import PasswordChecklist from '../components/ui/PasswordChecklist';
import { getErrorMessage } from '../lib/errors';
import { isStrongPassword, isValidEmail, isValidPersonName, PASSWORD_HINT } from '../lib/validate';

const ROLE_OPTIONS = [
  { value: 'buyer', label: 'Buyer', hint: 'Shop from local vendors' },
  { value: 'vendor', label: 'Seller / Vendor', hint: 'Open a shop and sell your work' },
];

const Register = () => {
  const { setAuth } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: params.get('role') === 'vendor' ? 'vendor' : 'buyer',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const setRole = (role) => {
    setForm((prev) => ({ ...prev, role }));
  };

  const validate = () => {
    const next = {};
    const name = form.name.trim();

    if (!name) next.name = 'Name is required';
    else if (name.length < 2 || name.length > 50) next.name = 'Name must be between 2 and 50 characters';
    else if (!isValidPersonName(name)) next.name = 'Name can only contain letters and spaces';

    const email = form.email.trim();
    if (!email) next.email = 'Email is required';
    else if (!isValidEmail(email)) next.email = 'Enter a valid email address';

    if (!form.password) next.password = 'Password is required';
    else if (!isStrongPassword(form.password)) next.password = PASSWORD_HINT;

    if (!form.confirmPassword) next.confirmPassword = 'Please confirm your password';
    else if (form.confirmPassword !== form.password) next.confirmPassword = 'Passwords do not match';

    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/register', {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });
      setAuth(data.user, data.token);
      toast.success(`Welcome to Unify, ${data.user.name.split(' ')[0]}`);
      navigate('/onboarding');
    } catch (error) {
      const fieldErrors = error?.response?.data?.errors;
      if (Array.isArray(fieldErrors)) {
        setErrors(
          Object.fromEntries(
            fieldErrors.filter((item) => item.field).map((item) => [item.field, item.message])
          )
        );
      }
      toast.error(getErrorMessage(error, 'Could not create your account'));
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
        <h1 className="auth__title">Create your account</h1>
        <p className="auth__subtitle">Join buyers and hidden-gem sellers in your city.</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label className="form-field__label" htmlFor="register-name">
              Name
            </label>
            <input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              className={`input ${errors.name ? 'input--error' : ''}`.trim()}
              value={form.name}
              onChange={handleChange}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'register-name-error' : undefined}
            />
            {errors.name && (
              <span className="form-field__error" id="register-name-error">
                {errors.name}
              </span>
            )}
          </div>

          <div className="form-field">
            <label className="form-field__label" htmlFor="register-email">
              Email
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              className={`input ${errors.email ? 'input--error' : ''}`.trim()}
              value={form.email}
              onChange={handleChange}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'register-email-error' : undefined}
            />
            {errors.email && (
              <span className="form-field__error" id="register-email-error">
                {errors.email}
              </span>
            )}
          </div>

          <div className="form-field">
            <label className="form-field__label" htmlFor="register-password">
              Password
            </label>
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              className={`input ${errors.password ? 'input--error' : ''}`.trim()}
              value={form.password}
              onChange={handleChange}
              aria-invalid={Boolean(errors.password)}
              aria-describedby="register-password-rules"
            />
            {errors.password && <span className="form-field__error">{errors.password}</span>}
            <div id="register-password-rules">
              <PasswordChecklist value={form.password} />
            </div>
          </div>

          <div className="form-field">
            <label className="form-field__label" htmlFor="register-confirm">
              Confirm password
            </label>
            <input
              id="register-confirm"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              className={`input ${errors.confirmPassword ? 'input--error' : ''}`.trim()}
              value={form.confirmPassword}
              onChange={handleChange}
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={errors.confirmPassword ? 'register-confirm-error' : undefined}
            />
            {errors.confirmPassword && (
              <span className="form-field__error" id="register-confirm-error">
                {errors.confirmPassword}
              </span>
            )}
          </div>

          <div className="form-field">
            <span className="form-field__label">I want to</span>
            <div className="role-toggle" role="group" aria-label="Account type">
              {ROLE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`role-toggle__option ${
                    form.role === option.value ? 'role-toggle__option--active' : ''
                  }`.trim()}
                  aria-pressed={form.role === option.value}
                  onClick={() => setRole(option.value)}
                >
                  <span className="role-toggle__title">{option.label}</span>
                  <span className="role-toggle__hint">{option.hint}</span>
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" size="lg" loading={submitting} className="auth__submit">
            Create account
          </Button>
        </form>

        <p className="auth__switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
