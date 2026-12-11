import { useState, useEffect, useRef, useCallback } from 'react';
import { getLeadChallengeApi, submitLeadApi } from '../../services/leadApi';
import './ContactSection.css';

const ContactSection = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    service: '',
    comments: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [honeypot, setHoneypot] = useState('');
  const [challenge, setChallenge] = useState({ token: '', imageDataUrl: '' });
  const [verificationAnswer, setVerificationAnswer] = useState('');
  const [loadingChallenge, setLoadingChallenge] = useState(true);
  const [challengeError, setChallengeError] = useState('');
  const formLoadedAtRef = useRef(0);

  const loadVerificationChallenge = useCallback(async () => {
    setLoadingChallenge(true);
    setChallengeError('');
    setVerificationAnswer('');
    try {
      const res = await getLeadChallengeApi();
      if (res && res.success && res.token && res.imageDataUrl) {
        setChallenge({ token: res.token, imageDataUrl: res.imageDataUrl });
      } else {
        setChallenge({ token: '', imageDataUrl: '' });
        setChallengeError(res?.message || 'Unable to load verification challenge.');
      }
    } catch {
      setChallenge({ token: '', imageDataUrl: '' });
      setChallengeError('Unable to reach verification service. Please retry.');
    } finally {
      setLoadingChallenge(false);
    }
  }, []);

  useEffect(() => {
    formLoadedAtRef.current = Date.now();
    let active = true;
    getLeadChallengeApi()
      .then((res) => {
        if (!active) return;
        if (res && res.success && res.token && res.imageDataUrl) {
          setChallenge({ token: res.token, imageDataUrl: res.imageDataUrl });
          setChallengeError('');
        } else {
          setChallenge({ token: '', imageDataUrl: '' });
          setChallengeError(res?.message || 'Unable to load verification challenge.');
        }
      })
      .catch(() => {
        if (!active) return;
        setChallenge({ token: '', imageDataUrl: '' });
        setChallengeError('Unable to reach verification service. Please retry.');
      })
      .finally(() => {
        if (active) setLoadingChallenge(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (feedback.message) {
      setFeedback({ type: '', message: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.service || !formData.comments) {
      setFeedback({ type: 'error', message: 'Please complete all required fields.' });
      return;
    }

    if (!challenge.token) {
      setFeedback({
        type: 'error',
        message: 'Human verification check is still loading. Please wait or click refresh.',
      });
      return;
    }

    if (!verificationAnswer.trim()) {
      setFeedback({
        type: 'error',
        message: 'Please enter the human verification answer before sending your message.',
      });
      return;
    }

    setIsSubmitting(true);
    setFeedback({ type: '', message: '' });

    try {
      const res = await submitLeadApi({
        name: formData.name,
        email: formData.email,
        service: formData.service,
        comments: formData.comments,
        companyWebsite: honeypot,
        formLoadedAt: formLoadedAtRef.current,
        verificationToken: challenge.token,
        verificationAnswer: verificationAnswer.trim(),
      });

      if (res && res.success) {
        setFeedback({
          type: 'success',
          message: `Thank you, ${formData.name.split(' ')[0]}! Your inquiry has been sent to our team. We'll be in touch shortly.`,
        });
        setFormData({
          name: '',
          email: '',
          service: '',
          comments: '',
        });
        setHoneypot('');
        formLoadedAtRef.current = Date.now();
        loadVerificationChallenge();
      } else {
        setFeedback({
          type: 'error',
          message: res?.message || 'Unable to submit your inquiry. Please try again.',
        });
        if (res?.refreshChallenge) {
          loadVerificationChallenge();
        }
      }
    } catch (err) {
      console.error(err);
      setFeedback({
        type: 'error',
        message: 'A network error occurred. Please ensure backend is running.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="contact-section" id="contact-section">
      <div className="contact-container">

        {/* Left Side: Info */}
        <div className="contact-info-wrapper">
          <h2 className="contact-title">Get In Touch</h2>
          <p className="contact-description">
            Sed ut perspiciatis unde omnis iste natus error sit voluptatem
            accusantium doloremque laudantium, totam rem aperiam.
          </p>

          <div className="contact-details">
            <a
              href="https://www.google.com/maps/search/?api=1&query=Canberra,+Australia"
              target="_blank"
              rel="noopener noreferrer"
              className="contact-detail-item contact-detail-link"
              title="Open Canberra, Australia in Google Maps"
              aria-label="Open Canberra, Australia location in Google Maps"
            >
              <div className="contact-icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
              </div>
              <div className="contact-text">
                <h3>Canberra, Australia ↗</h3>
                <p>Canberra, Australia</p>
              </div>
            </a>

            <a
              href="mailto:hello@genvaani.com.au"
              className="contact-detail-item contact-detail-link"
              title="Send email to hello@genvaani.com.au"
              aria-label="Send email to hello@genvaani.com.au"
            >
              <div className="contact-icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
              </div>
              <div className="contact-text">
                <h3>Email Us Directly</h3>
                <p>hello@genvaani.com.au</p>
              </div>
            </a>

            <div className="contact-detail-item">
              <div className="contact-icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                </svg>
              </div>
              <div className="contact-text">
                <h3>Call Our Studio</h3>
                <p>
                  <a href="tel:+61426650425" style={{ color: 'inherit', textDecoration: 'none' }}>+61 426 650 425</a>
                  <br />
                  <a href="tel:+61451178619" style={{ color: 'inherit', textDecoration: 'none' }}>+61 451 178 619</a>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="contact-form-wrapper">
          <h3 className="form-title">Your Detail</h3>

          {feedback.message && (
            <div className={`contact-feedback-banner ${feedback.type}`} role="alert">
              <span>{feedback.type === 'success' ? '✓' : '⚠'}</span>
              <span>{feedback.message}</span>
            </div>
          )}

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Name <span>*</span></label>
                <input 
                  type="text" 
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your Name" 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Email Address <span>*</span></label>
                <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Your Email" 
                  required 
                />
              </div>
            </div>
            <div className="form-group">
              <label>Service <span>*</span></label>
              <input 
                type="text" 
                name="service"
                value={formData.service}
                onChange={handleChange}
                placeholder="Service Required" 
                required 
              />
            </div>
            <div className="form-group">
              <label>Comments / Questions <span>*</span></label>
              <textarea 
                name="comments"
                value={formData.comments}
                onChange={handleChange}
                placeholder="Your Message" 
                rows="4" 
                required
              ></textarea>
            </div>

            {/* Honeypot field invisible to human visitors */}
            <div className="lead-honeypot-field" aria-hidden="true">
              <label htmlFor="lead-company-website">Company Website</label>
              <input
                id="lead-company-website"
                name="companyWebsite"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            {/* Human Verification CAPTCHA */}
            <div className="lead-human-check-box" aria-label="Human verification check">
              <div className="lead-human-check-info">
                <span className="lead-human-check-badge" aria-hidden="true">🛡️</span>
                <div>
                  <strong className="lead-human-check-title">Human Verification <span>*</span></strong>
                  <p className="lead-human-check-subtitle">Quick check to prevent spam inquiries</p>
                </div>
              </div>

              <div className="lead-human-check-controls">
                {loadingChallenge ? (
                  <span className="lead-human-check-loading">Loading check...</span>
                ) : challenge.imageDataUrl ? (
                  <img
                    src={challenge.imageDataUrl}
                    alt="Visual math verification challenge"
                    className="lead-human-check-svg"
                  />
                ) : (
                  <button
                    type="button"
                    className="lead-human-check-retry"
                    onClick={loadVerificationChallenge}
                  >
                    {challengeError ? 'Retry check' : 'Load check'}
                  </button>
                )}

                <button
                  type="button"
                  className="lead-human-check-refresh"
                  onClick={loadVerificationChallenge}
                  disabled={loadingChallenge}
                  title="Get a new verification question"
                  aria-label="Get a new verification question"
                >
                  ↻
                </button>

                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={verificationAnswer}
                  onChange={(e) => setVerificationAnswer(e.target.value)}
                  placeholder="Answer"
                  aria-label="Verification calculation answer"
                  className="lead-human-check-input"
                  required
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="contact-submit-btn" 
              disabled={isSubmitting}
            >
              {isSubmitting ? 'SENDING INQUIRY...' : 'SEND MESSAGE'}
            </button>
          </form>
        </div>

      </div>

      {/* Map Section */}
      <div className="contact-map-wrapper">
        <iframe
          title="Canberra, Australia Location Map"
          src="https://www.google.com/maps?q=Canberra,+Australia&output=embed"
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="contact-map-iframe"
        ></iframe>

        <div className="newsletter-overlay-wrapper">
          <div className="newsletter-overlay">
            <h2 className="newsletter-title">Let us Keep You<br /> Updated on Our Product</h2>
            <form className="newsletter-form" onSubmit={(e) => { e.preventDefault(); alert('Subscribed to newsletter updates!'); }}>
              <input type="email" placeholder="Your email address" required />
              <button type="submit">SUBMIT</button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
