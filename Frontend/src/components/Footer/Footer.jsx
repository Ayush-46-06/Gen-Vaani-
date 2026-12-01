import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin, FiMail, FiPhone, FiArrowRight } from 'react-icons/fi';
import { FaFacebookF, FaLinkedinIn, FaInstagram, FaTiktok } from 'react-icons/fa6';
import { getServicesApi } from '../../services/serviceApi';
import './Footer.css';
import logo from '../../assets/PNG/genvaani-footer-logo-white.png';

const DEFAULT_FOOTER_SERVICES = [
  { slug: 'ui-ux-design', title: 'UI & UX Design' },
  { slug: 'branding-identity', title: 'Branding & Identity' },
  { slug: 'creative-design', title: 'Creative Design & Media' },
  { slug: 'website-design', title: 'Website Design' },
  { slug: 'website-development', title: 'Website Development' },
  { slug: 'application-development', title: 'Application Development' },
  { slug: 'custom-software', title: 'Custom Software & APIs' },
  { slug: 'digital-marketing', title: 'Digital Marketing' },
  { slug: 'google-ads-meta-ads', title: 'Google & Meta Ads' },
  { slug: 'local-seo', title: 'Local SEO & Google Business' },
  { slug: 'social-media-management', title: 'Social Media Management' },
  { slug: 'email-marketing', title: 'Email Marketing' },
  { slug: 'general-it-support', title: 'General IT Support' },
  { slug: 'microsoft-365-setup', title: 'Microsoft 365 Setup' },
  { slug: 'google-workspace-setup', title: 'Google Workspace Setup' },
  { slug: 'business-email-solutions', title: 'Business Email Solutions' },
];

const QUICK_LINKS = [
  { name: 'Home', path: '/' },
  { name: 'About Us', path: '/about' },
  { name: 'Portfolio', path: '/portfolio' },
  { name: 'Pricing Packages', path: '/pricing' },
  // { name: 'Contact Us', path: '/contact' },
  { name: 'Book a Call', path: '/contact#booking-step-panel' },
  // { name: 'Admin Console', path: '/admin/login' },
];

const Footer = () => {
  const [services, setServices] = useState(DEFAULT_FOOTER_SERVICES);

  useEffect(() => {
    let isMounted = true;
    getServicesApi().then((res) => {
      if (isMounted && res && res.success && Array.isArray(res.services) && res.services.length > 0) {
        setServices(res.services);
      }
    }).catch((err) => console.warn('Footer services fetch error:', err));

    return () => {
      isMounted = false;
    };
  }, []);

  // Split services into columns of at most 6 items each (e.g. 6, 6, 4 for 16 services)
  const serviceChunks = useMemo(() => {
    const list = services && services.length > 0 ? services : DEFAULT_FOOTER_SERVICES;
    const chunkSize = 6;
    const chunks = [];
    for (let i = 0; i < list.length; i += chunkSize) {
      chunks.push(list.slice(i, i + chunkSize));
    }
    return chunks.length > 0 ? chunks : [[]];
  }, [services]);

  return (
    <footer className="footer-wrapper">
      {/* Top Wave Divider */}
      <div className="wave-divider wave-top">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path fill="#020B2D" d="M0,60 C320,120 420,0 720,60 C1020,120 1120,0 1440,60 L1440,120 L0,120 Z"></path>
        </svg>
      </div>

      <div className="footer-container">
        <div className="footer-top">
          {/* Brand Column */}
          <div className="footer-col brand-col">
            <Link to="/" className="footer-logo-link">
              <img src={logo} alt="GenVaani Logo" className="footer-logo" />
              <span className="footer-tagline">Your Voice, Always Heard</span>
            </Link>
            <p className="footer-description">
              Transforming businesses with innovative solutions since 2026. We help companies scale efficiently and sustainably with high-performance digital products.
            </p>
            <div className="social-icons">
              <a
                href="https://www.instagram.com/genvaani.australia/"
                target="_blank"
                rel="noopener noreferrer"
                className="social-icon"
                title="Instagram"
                aria-label="Instagram"
              >
                <FaInstagram />
              </a>
              <a
                href="https://www.linkedin.com/in/gen-vaani-australia-243348424/"
                target="_blank"
                rel="noopener noreferrer"
                className="social-icon"
                title="LinkedIn"
                aria-label="LinkedIn"
              >
                <FaLinkedinIn />
              </a>
              <a
                href="https://www.facebook.com/people/GenVaani/61584871261698/"
                target="_blank"
                rel="noopener noreferrer"
                className="social-icon"
                title="Facebook"
                aria-label="Facebook"
              >
                <FaFacebookF />
              </a>
              <a
                href="https://www.tiktok.com/@genvaani.australia"
                target="_blank"
                rel="noopener noreferrer"
                className="social-icon"
                title="TikTok"
                aria-label="TikTok"
              >
                <FaTiktok />
              </a>
            </div>
          </div>

          {/* All Webpages Made (Quick Links) */}
          <div className="footer-col links-col">
            <h4 className="footer-heading">Quick Links</h4>
            <ul className="footer-links-list">
              {QUICK_LINKS.map((link, idx) => (
                <li key={idx}>
                  <Link to={link.path} className="footer-link">
                    <FiArrowRight className="link-bullet-arrow" />
                    <span>{link.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Admin Services Dynamic List: Chunked into columns of at most 5 items each */}
          <div className={`footer-col services-col ${serviceChunks.length > 1 ? 'services-col-multi' : ''}`}>
            <h4 className="footer-heading">Our Services</h4>
            <div className="footer-services-grid">
              {serviceChunks.map((chunk, chunkIdx) => (
                <ul key={chunkIdx} className="footer-links-list">
                  {chunk.map((svc) => (
                    <li key={svc._id || svc.id || svc.slug}>
                      <Link to={`/services/${svc.slug}`} className="footer-link">
                        <FiArrowRight className="link-bullet-arrow" />
                        <span>{svc.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>

          {/* Contact Information */}
          <div className="footer-col contact-col">
            <h4 className="footer-heading">Get In Touch</h4>
            <a
              href="https://maps.google.com/?q=Canberra,+Australia"
              target="_blank"
              rel="noopener noreferrer"
              className="contact-item contact-item-link"
              title="Open Canberra, Australia in Google Maps"
              aria-label="Open our location in Canberra, Australia on Google Maps"
            >
              <span className="contact-icon-box" aria-hidden="true">
                <FiMapPin />
              </span>
              <p>Canberra, Australia</p>
            </a>
            <a
              href="mailto:hello@genvaani.com.au"
              className="contact-item contact-item-link"
              title="Send email to hello@genvaani.com.au"
              aria-label="Send email to hello@genvaani.com.au"
            >
              <span className="contact-icon-box" aria-hidden="true">
                <FiMail />
              </span>
              <p>hello@genvaani.com.au</p>
            </a>
            <div className="contact-item">
              <span className="contact-icon-box" aria-hidden="true">
                <FiPhone />
              </span>
              <div className="contact-phone-stack">
                <a
                  href="tel:+61426650425"
                  className="contact-link"
                  title="Call +61 426 650 425"
                  aria-label="Call +61 426 650 425"
                >
                  +61 426 650 425
                </a>
                <a
                  href="tel:+61451178619"
                  className="contact-link"
                  title="Call +61 451 178 619"
                  aria-label="Call +61 451 178 619"
                >
                  +61 451 178 619
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="copyright">&copy; 2026 GenVaani. All rights reserved.</p>
          <div className="legal-links">
            <Link to="/terms-of-service">Terms of Service</Link>
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/cookie-policy">Cookie Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
