import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiShield, FiSliders, FiCheck, FiX } from 'react-icons/fi';
import { usePreloader } from '../../context/PreloaderContext';
import './SitePreferencesBanner.css';

const STORAGE_KEY = 'genvaani_site_prefs';

const DEFAULT_PREFS = {
  essential: true,
  analytics: true,
  functional: true,
};

function readStoredPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('genvaani_cookie_consent');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && typeof parsed.status === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function saveStoredPrefs(prefs, status) {
  const payload = {
    essential: true,
    analytics: Boolean(prefs.analytics),
    functional: Boolean(prefs.functional),
    status,
    updatedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors in private browsing
  }

  if (typeof window !== 'undefined') {
    window.__gvSitePreferences = payload;
    window.dispatchEvent(new CustomEvent('gv-site-prefs-updated', { detail: payload }));
  }

  return payload;
}

const SitePreferencesBanner = () => {
  const { isPreloaderDone } = usePreloader();
  const [visible, setVisible] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [prefs, setPrefs] = useState(() => {
    const existing = readStoredPrefs();
    if (existing) {
      return {
        essential: true,
        analytics: Boolean(existing.analytics),
        functional: Boolean(existing.functional),
      };
    }
    return DEFAULT_PREFS;
  });

  // Sync window reference & show notice on first visit once preloader finishes
  useEffect(() => {
    const existing = readStoredPrefs();
    if (existing) {
      if (typeof window !== 'undefined') {
        window.__gvSitePreferences = existing;
      }
      return;
    }

    if (!isPreloaderDone) return;

    const timer = setTimeout(() => {
      setVisible(true);
    }, 450);

    return () => clearTimeout(timer);
  }, [isPreloaderDone]);

  // Allow footer "Cookie Settings" button to re-open preferences anytime
  useEffect(() => {
    const handleOpenSettings = () => {
      const existing = readStoredPrefs();
      if (existing) {
        setPrefs({
          essential: true,
          analytics: Boolean(existing.analytics),
          functional: Boolean(existing.functional),
        });
      }
      setShowPreferences(true);
      setVisible(true);
    };

    window.addEventListener('gv-open-site-prefs', handleOpenSettings);
    return () => window.removeEventListener('gv-open-site-prefs', handleOpenSettings);
  }, []);

  if (!visible) return null;

  const handleAcceptAll = () => {
    saveStoredPrefs({ essential: true, analytics: true, functional: true }, 'accepted_all');
    setShowPreferences(false);
    setVisible(false);
  };

  const handleEssentialOnly = () => {
    saveStoredPrefs({ essential: true, analytics: false, functional: false }, 'essential_only');
    setShowPreferences(false);
    setVisible(false);
  };

  const handleSavePreferences = () => {
    const status = prefs.analytics && prefs.functional ? 'accepted_all' : 'custom';
    saveStoredPrefs(prefs, status);
    setShowPreferences(false);
    setVisible(false);
  };

  return (
    <aside
      className="gv-prefs-banner"
      role="dialog"
      aria-modal="false"
      aria-label="Privacy and cookie preferences notice"
    >
      <div className="gv-prefs-card">
        <div className="gv-prefs-top">
          <div className="gv-prefs-header">
            <div className="gv-prefs-icon" aria-hidden="true">
              <FiShield />
            </div>
            <div className="gv-prefs-copy">
              <h2 className="gv-prefs-title">Privacy &amp; Cookie Notice</h2>
              <p className="gv-prefs-text">
                GenVaani uses essential cookies to keep booking, security, and navigation working reliably,
                plus optional analytics &amp; preference cookies to improve site performance. Read our{' '}
                <Link to="/privacy-policy" className="gv-prefs-link">
                  Privacy Policy
                </Link>{' '}
                and{' '}
                <Link to="/cookie-policy" className="gv-prefs-link">
                  Cookie Policy
                </Link>
                .
              </p>
            </div>
            <button
              type="button"
              className="gv-prefs-close"
              onClick={handleEssentialOnly}
              aria-label="Dismiss with essential cookies only"
              title="Close and keep essential cookies only"
            >
              <FiX />
            </button>
          </div>

          {showPreferences && (
            <div className="gv-prefs-list" role="region" aria-label="Preference categories">
              <div className="gv-prefs-row">
                <div>
                  <div className="gv-prefs-title-wrap">
                    <strong>Essential Core Cookies</strong>
                    <span className="gv-prefs-badge">Always Active</span>
                  </div>
                  <p>Required for navigation, booking protection, security, and session integrity.</p>
                </div>
                <label className="gv-toggle is-locked" aria-label="Essential cookies always active">
                  <input type="checkbox" checked disabled />
                  <span className="gv-toggle-slider" />
                </label>
              </div>

              <div className="gv-prefs-row">
                <div>
                  <strong>Analytics &amp; Performance</strong>
                  <p>Measures page speed and aggregate traffic patterns without selling personal data.</p>
                </div>
                <label className="gv-toggle">
                  <input
                    type="checkbox"
                    checked={prefs.analytics}
                    onChange={(e) => setPrefs((prev) => ({ ...prev, analytics: e.target.checked }))}
                  />
                  <span className="gv-toggle-slider" />
                </label>
              </div>

              <div className="gv-prefs-row">
                <div>
                  <strong>Functional Preferences</strong>
                  <p>Remembers timezone, filter selections, and interface preferences between visits.</p>
                </div>
                <label className="gv-toggle">
                  <input
                    type="checkbox"
                    checked={prefs.functional}
                    onChange={(e) => setPrefs((prev) => ({ ...prev, functional: e.target.checked }))}
                  />
                  <span className="gv-toggle-slider" />
                </label>
              </div>
            </div>
          )}
        </div>

        <div className="gv-prefs-actions">
          <button
            type="button"
            className="gv-prefs-btn gv-prefs-btn-ghost"
            onClick={() => setShowPreferences((prev) => !prev)}
          >
            <FiSliders aria-hidden="true" />
            <span>{showPreferences ? 'Hide Options' : 'Cookie Preferences'}</span>
          </button>

          <div className="gv-prefs-primary-actions">
            <button
              type="button"
              className="gv-prefs-btn gv-prefs-btn-secondary"
              onClick={handleEssentialOnly}
            >
              Essential Only
            </button>

            {showPreferences ? (
              <button
                type="button"
                className="gv-prefs-btn gv-prefs-btn-primary"
                onClick={handleSavePreferences}
              >
                <FiCheck aria-hidden="true" />
                <span>Save Preferences</span>
              </button>
            ) : (
              <button
                type="button"
                className="gv-prefs-btn gv-prefs-btn-primary"
                onClick={handleAcceptAll}
              >
                Accept All
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};

export default SitePreferencesBanner;
