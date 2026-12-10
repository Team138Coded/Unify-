import { passwordChecks } from '../../lib/validate';

const PasswordChecklist = ({ value = '' }) => (
  <ul className="password-checklist" aria-label="Password requirements">
    {passwordChecks(value).map((rule) => (
      <li
        key={rule.id}
        className={`password-checklist__item ${rule.met ? 'password-checklist__item--met' : ''}`.trim()}
      >
        <span className="password-checklist__mark" aria-hidden="true">
          {rule.met ? '✓' : '·'}
        </span>
        {rule.label}
        <span className="sr-only">{rule.met ? ' met' : ' not met'}</span>
      </li>
    ))}
  </ul>
);

export default PasswordChecklist;
