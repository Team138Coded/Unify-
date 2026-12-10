import { useState } from 'react';
import toast from 'react-hot-toast';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import Reveal from '../components/ui/Reveal';
import { isValidEmail, isValidPersonName } from '../lib/validate';

const SUBJECTS = [
  { value: 'general', label: 'General Inquiry' },
  { value: 'vendor', label: 'Vendor Onboarding' },
  { value: 'issue', label: 'Report an Issue' },
];

const FAQ_ITEMS = [
  {
    question: 'Is Unify free for buyers?',
    answer:
      'Yes. Browsing shops, comparing products and messaging vendors costs nothing. You only pay the maker for what you order, in PKR.',
  },
  {
    question: 'How do I open a shop?',
    answer:
      'Create a vendor account, then add your shop name, city, category and a short description from the dashboard. Once your shop is live you can list products with photos and prices.',
  },
  {
    question: 'How are vendors verified?',
    answer:
      'Every shop is connected to a registered account and a real city. Our team reviews new shops for complete details before they are promoted. If something looks wrong, report it and we will investigate.',
  },
  {
    question: 'Do you handle delivery or payments?',
    answer:
      'Orders are arranged directly with the maker so they keep control of pricing and fulfilment. Delivery, pickup and payment methods are agreed with the vendor when you contact them.',
  },
  {
    question: 'Which cities do you cover?',
    answer:
      'Unify currently highlights makers in Islamabad, Rawalpindi, Lahore, Karachi and Multan. Vendors from other cities can still join while we expand coverage.',
  },
];

const INITIAL_FORM = { name: '', email: '', subject: 'general', message: '' };

const Contact = () => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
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

    if (!SUBJECTS.some((subject) => subject.value === form.subject)) {
      next.subject = 'Choose a subject';
    }

    const message = form.message.trim();
    if (!message) next.message = 'Message is required';
    else if (message.length < 10) next.message = 'Tell us a little more (at least 10 characters)';
    else if (message.length > 1000) next.message = 'Message must be 1000 characters or fewer';

    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    // No contact endpoint yet — confirm in the UI and keep the demo self-contained.
    await new Promise((resolve) => {
      window.setTimeout(resolve, 600);
    });
    toast.success('Message sent. We usually reply within one business day.');
    setForm(INITIAL_FORM);
    setErrors({});
    setSubmitting(false);
  };

  return (
    <Layout>
      <div className="contact">
        <section className="contact-hero">
          <div className="container">
            <span className="hero__eyebrow">Contact &amp; FAQ</span>
            <h1 className="contact-hero__title">Let’s talk about the market.</h1>
            <p className="contact-hero__lede">
              Questions about an order, a shop application or something that looks off? Send a note
              and a real person on the Unify team will get back to you.
            </p>
          </div>
        </section>

        <section className="contact__body container">
          <Reveal className="contact__form-col">
            <form className="card contact-form" onSubmit={handleSubmit} noValidate>
              <h2 className="contact-form__title">Send a message</h2>
              <p className="contact-form__text">
                Fields marked with an asterisk are required. We reply Monday to Saturday.
              </p>

              <div className="form-grid-2">
                <div className="form-field">
                  <label className="form-field__label" htmlFor="contact-name">
                    Name *
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    className={`input ${errors.name ? 'input--error' : ''}`.trim()}
                    value={form.name}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                  />
                  {errors.name && (
                    <span className="form-field__error" id="contact-name-error">
                      {errors.name}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label className="form-field__label" htmlFor="contact-email">
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    className={`input ${errors.email ? 'input--error' : ''}`.trim()}
                    value={form.email}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                  />
                  {errors.email && (
                    <span className="form-field__error" id="contact-email-error">
                      {errors.email}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-field">
                <label className="form-field__label" htmlFor="contact-subject">
                  Subject *
                </label>
                <select
                  id="contact-subject"
                  name="subject"
                  className={`input ${errors.subject ? 'input--error' : ''}`.trim()}
                  value={form.subject}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.subject)}
                >
                  {SUBJECTS.map((subject) => (
                    <option key={subject.value} value={subject.value}>
                      {subject.label}
                    </option>
                  ))}
                </select>
                {errors.subject && <span className="form-field__error">{errors.subject}</span>}
              </div>

              <div className="form-field">
                <label className="form-field__label" htmlFor="contact-message">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  className={`input ${errors.message ? 'input--error' : ''}`.trim()}
                  rows={6}
                  placeholder="Tell us what you need help with."
                  value={form.message}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : 'contact-message-hint'}
                />
                {errors.message ? (
                  <span className="form-field__error" id="contact-message-error">
                    {errors.message}
                  </span>
                ) : (
                  <span className="form-field__hint" id="contact-message-hint">
                    {form.message.trim().length}/1000 characters
                  </span>
                )}
              </div>

              <Button type="submit" size="lg" loading={submitting}>
                Send message
              </Button>
            </form>
          </Reveal>

          <div className="contact__side">
            <Reveal className="support-card" delay={80}>
              <span className="support-card__label">Local hub</span>
              <h3 className="support-card__title">Islamabad &amp; Wah Cantt</h3>
              <p className="support-card__text">
                Pickup and maker meet-ups are coordinated from our twin-city hub. The exact address is
                shared when an order is confirmed.
              </p>
            </Reveal>

            <Reveal className="support-card" delay={140}>
              <span className="support-card__label">Email</span>
              <h3 className="support-card__title">
                <a href="mailto:support@unify.pk">support@unify.pk</a>
              </h3>
              <p className="support-card__text">
                Order questions, vendor onboarding and issue reports all land in the same inbox.
              </p>
            </Reveal>

            <Reveal className="support-card" delay={200}>
              <span className="support-card__label">Response hours</span>
              <h3 className="support-card__title">Mon–Sat · 10:00–19:00 PKT</h3>
              <p className="support-card__text">
                Most messages get a reply within one business day. Issues with an active order are
                prioritised.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="contact-faq">
          <div className="container contact-faq__inner">
            <Reveal className="section__head">
              <span className="band__eyebrow band__eyebrow--dark">Quick answers</span>
              <h2 className="section__title">Frequently asked questions</h2>
              <p className="section__subtitle">
                The things buyers and vendors ask us most often.
              </p>
            </Reveal>

            <div className="faq">
              {FAQ_ITEMS.map((item, index) => {
                const isOpen = openFaq === index;
                return (
                  <div
                    key={item.question}
                    className={`faq__item ${isOpen ? 'faq__item--open' : ''}`.trim()}
                  >
                    <h3 className="faq__heading">
                      <button
                        type="button"
                        className="faq__question"
                        id={`faq-trigger-${index}`}
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${index}`}
                        onClick={() => setOpenFaq(isOpen ? -1 : index)}
                      >
                        <span>{item.question}</span>
                        <span className="faq__icon" aria-hidden="true">
                          {isOpen ? '−' : '+'}
                        </span>
                      </button>
                    </h3>
                    <div
                      className="faq__answer"
                      id={`faq-panel-${index}`}
                      role="region"
                      aria-labelledby={`faq-trigger-${index}`}
                      hidden={!isOpen}
                    >
                      <p>{item.answer}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default Contact;
