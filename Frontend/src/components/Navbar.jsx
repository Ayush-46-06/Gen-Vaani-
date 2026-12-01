import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getServicesApi } from '../services/serviceApi';
import {
  getCategoriesApi,
  DEFAULT_CATEGORIES,
} from '../services/categoryApi';
import {
  getCategoryVisualMeta,
  getServiceRowIcon,
} from '../utils/serviceMenuMeta';

import './Navbar.css';
import logo from '../assets/PNG/genvaani-navbar-logo-clean.webp';

const DEFAULT_SERVICES = [
  // Column 1: Design & Creative
  {
    slug: 'ui-ux-design',
    title: 'UI & UX Design',
    category: 'Design & Creative',
    description: 'Beautiful and engaging interfaces that solve real user problems.',
  },
  {
    slug: 'branding-identity',
    title: 'Branding & Identity',
    category: 'Design & Creative',
    description: 'Logo systems, brand books, typography and visual identity.',
  },
  {
    slug: 'creative-design',
    title: 'Creative Design & Media',
    category: 'Design & Creative',
    description: 'Creative graphics, illustrations and marketing visuals.',
  },
  {
    slug: 'website-design',
    title: 'Website Design',
    category: 'Design & Creative',
    description: 'Conversion-focused, modern website design tailored to your brand.',
  },
  // Column 2: Development & Technology
  {
    slug: 'website-development',
    title: 'Website Development',
    category: 'Development & Technology',
    description: 'High-performance websites built to grow your business.',
  },
  {
    slug: 'application-development',
    title: 'Application Development',
    category: 'Development & Technology',
    description: 'Modern web and mobile applications for your customers.',
  },
  {
    slug: 'custom-software',
    title: 'Custom Software & APIs',
    category: 'Development & Technology',
    description: 'Scalable software, APIs and intelligent integrations.',
  },
  // Column 3: Digital Marketing
  {
    slug: 'digital-marketing',
    title: 'Digital Marketing',
    category: 'Digital Marketing',
    description: 'Content, social media and growth strategies for your brand.',
  },
  {
    slug: 'google-ads-meta-ads',
    title: 'Google & Meta Ads',
    category: 'Digital Marketing',
    description: 'Performance campaigns designed to maximize your ROI.',
  },
  {
    slug: 'local-seo',
    title: 'Local SEO & Google Business',
    category: 'Digital Marketing',
    description: 'Improve your local search rankings and Google Business visibility.',
  },
  {
    slug: 'social-media-management',
    title: 'Social Media Management',
    category: 'Digital Marketing',
    description: 'Consistent content creation, scheduling, and community growth.',
  },
  {
    slug: 'email-marketing',
    title: 'Email Marketing',
    category: 'Digital Marketing',
    description: 'Automated email campaigns, newsletters, and retention funnels.',
  },
  // Column 4: Business IT Solutions
  {
    slug: 'general-it-support',
    title: 'General IT Support',
    category: 'Business IT Solutions',
    description: 'Reliable day-to-day IT helpdesk, troubleshooting, and device care.',
  },
  {
    slug: 'microsoft-365-setup',
    title: 'Microsoft 365 Setup',
    category: 'Business IT Solutions',
    description: 'Seamless Microsoft 365 deployment, Teams, SharePoint, and security.',
  },
  {
    slug: 'google-workspace-setup',
    title: 'Google Workspace Setup',
    category: 'Business IT Solutions',
    description: 'Complete Google Workspace migration, Drive, Meet, and admin setup.',
  },
  {
    slug: 'business-email-solutions',
    title: 'Business Email Solutions',
    category: 'Business IT Solutions',
    description: 'Custom domain business email with SPF, DKIM, and DMARC protection.',
  },
];

const ArrowIcon = ({ className = '' }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <path d="M5 12H19M12 5L19 12L12 19" />
  </svg>
);

const ChevronIcon = ({ className = '' }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <path d="M6 9L12 15L18 9" />
  </svg>
);

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);

  const navbarRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const servicesButtonRef = useRef(null);
  const megaMenuRef = useRef(null);
  const [notchLeft, setNotchLeft] = useState(null);

  const [categories, setCategories] = useState(
    DEFAULT_CATEGORIES || []
  );

  const [services, setServices] = useState(DEFAULT_SERVICES);

  // Scroll detection
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 25);
    };

    handleScroll();

    window.addEventListener('scroll', handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Dynamically align pointer notch under Services button
  useEffect(() => {
    const updateNotch = () => {
      if (servicesButtonRef.current && megaMenuRef.current) {
        const btnRect = servicesButtonRef.current.getBoundingClientRect();
        const menuRect = megaMenuRef.current.getBoundingClientRect();
        const btnCenter = btnRect.left + btnRect.width / 2;
        const calculatedNotch = btnCenter - menuRect.left;
        if (calculatedNotch > 20 && calculatedNotch < menuRect.width - 20) {
          setNotchLeft(calculatedNotch);
        }
      }
    };

    if (servicesOpen) {
      updateNotch();
      const timer = setTimeout(updateNotch, 50);
      window.addEventListener('resize', updateNotch);
      return () => {
        clearTimeout(timer);
        window.removeEventListener('resize', updateNotch);
      };
    }
  }, [servicesOpen]);

  // Fetch categories and services from backend (and re-sync if catalog is updated)
  useEffect(() => {
    let mounted = true;

    const loadCatalog = () => {
      Promise.all([getCategoriesApi(), getServicesApi()])
        .then(([categoryRes, serviceRes]) => {
          if (!mounted) return;

          if (
            categoryRes?.success &&
            Array.isArray(categoryRes.categories) &&
            categoryRes.categories.length
          ) {
            setCategories(
              categoryRes.categories.filter(
                (category) => category.isActive !== false
              )
            );
          }

          if (
            serviceRes?.success &&
            Array.isArray(serviceRes.services) &&
            serviceRes.services.length
          ) {
            setServices(serviceRes.services);
          }
        })
        .catch((error) => {
          console.warn('Navbar data loading error:', error);
        });
    };

    loadCatalog();
    window.addEventListener('gv-catalog-updated', loadCatalog);

    return () => {
      mounted = false;
      window.removeEventListener('gv-catalog-updated', loadCatalog);
    };
  }, []);

  // Close menus on navigation
  useEffect(() => {
    setServicesOpen(false);
    setMobileOpen(false);
    setMobileServicesOpen(false);
  }, [location.pathname]);

  // Close menus when clicking outside the navbar and mobile drawer
  useEffect(() => {
    const handleClickOutside = (event) => {
      const insideNavbar = navbarRef.current && navbarRef.current.contains(event.target);
      const insideMobileMenu = mobileMenuRef.current && mobileMenuRef.current.contains(event.target);
      if (!insideNavbar && !insideMobileMenu) {
        setServicesOpen(false);
        setMobileOpen(false);
        setMobileServicesOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  // Prevent background scrolling on mobile & reset nested services dropdown when menu closes
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    if (!mobileOpen) {
      setMobileServicesOpen(false);
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  // Escape key
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setServicesOpen(false);
        setMobileOpen(false);
        setMobileServicesOpen(false);
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Organize services into categories
  const serviceColumns = useMemo(() => {
    const activeCategories = (categories || []).filter(
      (category) => category?.isActive !== false
    );

    const columns = activeCategories.map((category) => {
      const categoryName = (category.name || '')
        .trim()
        .toLowerCase();

      return {
        id:
          category._id ||
          category.id ||
          category.slug ||
          category.name,

        name: category.name,
        slug: category.slug,
        tagline: category.tagline,
        icon: category.icon || category.name,
        bannerImage: category.bannerImage || '',

        services: services.filter(
          (service) =>
            service.isActive !== false &&
            (service.category || '').trim().toLowerCase() ===
            categoryName
        ),
      };
    });

    // Put unmatched services into a suitable category
    const assignedSlugs = new Set(
      columns.flatMap((column) =>
        column.services.map((service) => service.slug)
      )
    );

    const unmatched = services.filter(
      (service) =>
        service.isActive !== false &&
        !assignedSlugs.has(service.slug)
    );

    unmatched.forEach((service) => {
      const value = `${service.slug || ''} ${service.title || ''
        }`.toLowerCase();

      const target =
        columns.find((column) => {
          const categoryName = column.name.toLowerCase();

          if (
            value.includes('design') ||
            value.includes('brand') ||
            value.includes('creative')
          ) {
            return categoryName.includes('design');
          }

          if (
            value.includes('web') ||
            value.includes('app') ||
            value.includes('software')
          ) {
            return categoryName.includes('development');
          }

          if (
            value.includes('seo') ||
            value.includes('market') ||
            value.includes('ads') ||
            value.includes('social') ||
            value.includes('email marketing')
          ) {
            return categoryName.includes('marketing');
          }

          if (
            value.includes('it') ||
            value.includes('microsoft') ||
            value.includes('workspace') ||
            value.includes('email')
          ) {
            return categoryName.includes('it') || categoryName.includes('business');
          }

          return false;
        }) || columns[0];

      if (target) {
        target.services.push(service);
      }
    });

    return columns;
  }, [categories, services]);

  const toggleMobileMenu = () => {
    setMobileOpen((previous) => {
      const next = !previous;
      if (!next) {
        setMobileServicesOpen(false);
      }
      return next;
    });
  };

  const closeAllMenus = () => {
    setServicesOpen(false);
    setMobileOpen(false);
    setMobileServicesOpen(false);
  };

  const closeMobileMenu = closeAllMenus;

  const handleNavClick = (path, e) => {
    if (e) {
      e.preventDefault();
    }
    closeAllMenus();

    try {
      const targetUrl = new URL(path, window.location.origin);
      const isCurrentPath = location.pathname === targetUrl.pathname;

      if (isCurrentPath && !targetUrl.hash && !targetUrl.search) {
        window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      } else if (isCurrentPath && targetUrl.hash) {
        const targetId = targetUrl.hash.replace('#', '');
        if (location.hash !== targetUrl.hash) {
          navigate(`${targetUrl.pathname}${targetUrl.search}${targetUrl.hash}`);
        }
        setTimeout(() => {
          document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 20);
      } else {
        navigate(`${targetUrl.pathname}${targetUrl.search}${targetUrl.hash}`);
      }
    } catch {
      navigate(path);
    }
  };

  const isActive = (path) => location.pathname === path;

  const isServicesActive =
    location.pathname.startsWith('/services');

  return (
    <>
      {/* =====================================
          MAIN NAVBAR
      ===================================== */}

      <nav
        ref={navbarRef}
        className={`gvn-navbar ${scrolled ? 'gvn-navbar-scrolled' : ''
          }`}
        aria-label="Main navigation"
      >
        {/* LOGO */}

        <div className="gvn-logo">
          <a
            href="/"
            onClick={(e) => handleNavClick('/', e)}
            className="gvn-logo-link"
          >
            <img src={logo} alt="GenVaani" className="gvn-logo-img" />
            <span className="gvn-tagline">Your Voice, Always Heard</span>
          </a>
        </div>

        {/* DESKTOP NAVIGATION */}

        <ul className="gvn-nav-links">

          <li>
            <a
              href="/"
              className={`gvn-nav-link ${isActive('/') ? 'active' : ''
                }`}
              onClick={(e) => handleNavClick('/', e)}
            >
              Home
            </a>
          </li>

          {/* SERVICES */}

          <li
            className={`gvn-services-wrapper ${servicesOpen ? 'open' : ''
              }`}
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <button
              ref={servicesButtonRef}
              type="button"
              className={`gvn-nav-link gvn-services-button ${isServicesActive ? 'active' : ''
                } ${servicesOpen ? 'menu-open' : ''}`}
              aria-expanded={servicesOpen}
              onClick={() =>
                setServicesOpen((previous) => !previous)
              }
            >
              Services

              <ChevronIcon
                className={`gvn-chevron ${servicesOpen ? 'rotated' : ''
                  }`}
              />
            </button>

            {/* MEGA MENU */}
            <div
              ref={megaMenuRef}
              className={`gvn-mega-menu ${serviceColumns.length >= 4 ? 'gvn-mega-menu-4col' : ''}`}
              style={{
                width:
                  serviceColumns.length >= 4
                    ? 'min(1260px, calc(100vw - 32px))'
                    : 'min(1040px, calc(100vw - 32px))',
              }}
            >
              {/* TOP ARROW NOTCH: Points directly up to Services link */}
              <div
                className="gvn-mega-menu-notch"
                style={notchLeft ? { left: `${notchLeft}px` } : undefined}
                aria-hidden="true"
              />

              {/* BACKEND-DRIVEN CATEGORY CARDS */}
              <div className="gvn-mega-cards">
                {serviceColumns.map((column) => {
                  const meta = getCategoryVisualMeta(column);
                  return (
                    <div
                      className="gvn-category-card"
                      key={column.id}
                    >
                      {/* TOP ILLUSTRATED BANNER FROM BACKEND */}
                      <div className="gvn-card-banner">
                        <img
                          src={meta.bannerImage}
                          alt={column.name}
                          className="gvn-card-banner-img"
                        />
                      </div>

                      {/* CARD BODY */}
                      <div className="gvn-card-body">
                        <div className="gvn-col-header">
                          <div className={`gvn-col-badge ${meta.badgeClass}`}>
                            {meta.icon}
                          </div>
                          <div className="gvn-col-heading-text">
                            <h4 className="gvn-col-title">
                              {column.name}
                            </h4>
                            <p className="gvn-col-tagline">
                              {meta.tagline}
                            </p>
                          </div>
                        </div>

                        {/* SERVICES LIST CAPTURED FROM BACKEND */}
                        <div className="gvn-service-items">
                          {column.services.length > 0 ? (
                            column.services.map((service, serviceIndex) => (
                              <a
                                key={
                                  service.slug ||
                                  service._id ||
                                  serviceIndex
                                }
                                href={`/services/${service.slug}`}
                                className="gvn-service-row"
                                onClick={(e) =>
                                  handleNavClick(`/services/${service.slug}`, e)
                                }
                              >
                                <span className="gvn-service-row-left">
                                  <span className="gvn-service-icon">
                                    {getServiceRowIcon(service)}
                                  </span>
                                  <span className="gvn-service-name">
                                    {service.title}
                                  </span>
                                </span>
                                <span className="gvn-service-arrow" aria-hidden="true">
                                  ›
                                </span>
                              </a>
                            ))
                          ) : (
                            <span className="gvn-empty-service">
                              Coming soon
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </li>

          <li>
            <a
              href="/portfolio"
              className={`gvn-nav-link ${isActive('/portfolio') ? 'active' : ''
                }`}
              onClick={(e) => handleNavClick('/portfolio', e)}
            >
              Portfolio
            </a>
          </li>

          <li>
            <a
              href="/pricing"
              className={`gvn-nav-link ${isActive('/pricing') ? 'active' : ''
                }`}
              onClick={(e) => handleNavClick('/pricing', e)}
            >
              Pricing
            </a>
          </li>

          <li>
            <a
              href="/about"
              className={`gvn-nav-link ${isActive('/about') ? 'active' : ''
                }`}
              onClick={(e) => handleNavClick('/about', e)}
            >
              About Us
            </a>
          </li>

        </ul>

        {/* DESKTOP CTA */}

        <div className="gvn-desktop-cta">

          <a
            href="/contact#booking-step-panel"
            className="gvn-book-button"
            onClick={(e) => handleNavClick('/contact#booking-step-panel', e)}
          >
            <span>Book a Call</span>
            <ArrowIcon />
          </a>

        </div>

        {/* MOBILE HAMBURGER */}

        <button
          type="button"
          className={`gvn-hamburger ${mobileOpen ? 'active' : ''
            }`}
          onClick={toggleMobileMenu}
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
        >
          <span />
          <span />
          <span />
        </button>

      </nav>

      {/* =====================================
          MOBILE MENU BACKDROP
      ===================================== */}

      <button
        type="button"
        className={`gvn-mobile-backdrop ${mobileOpen ? 'visible' : ''
          }`}
        onClick={closeMobileMenu}
        aria-label="Close menu"
        tabIndex={mobileOpen ? 0 : -1}
      />

      {/* =====================================
          MOBILE MENU
      ===================================== */}

      <div
        ref={mobileMenuRef}
        className={`gvn-mobile-menu ${mobileOpen ? 'visible' : ''
          }`}
        aria-hidden={!mobileOpen}
      >

        <div className="gvn-mobile-header">
          <span>EXPLORE GEN-VAANI</span>
          {/* <span className="gvn-mobile-status" /> */}
        </div>

        <div className="gvn-mobile-links">

          <a
            href="/"
            className={`gvn-mobile-link ${isActive('/') ? 'active' : ''
              }`}
            onClick={(e) => handleNavClick('/', e)}
          >
            Home
          </a>

          {/* MOBILE SERVICES */}

          <div className="gvn-mobile-services">

            <button
              type="button"
              className={`gvn-mobile-link ${isServicesActive ? 'active' : ''
                }`}
              onClick={() =>
                setMobileServicesOpen((previous) => !previous)
              }
              aria-expanded={mobileServicesOpen}
            >
              <span>Services</span>

              <ChevronIcon
                className={`gvn-chevron ${mobileServicesOpen ? 'rotated' : ''
                  }`}
              />
            </button>

            <div
              className={`gvn-mobile-service-content ${mobileServicesOpen ? 'expanded' : ''
                }`}
            >

              <div className="gvn-mobile-service-inner">

                {serviceColumns.map((column) => {
                  const meta = getCategoryVisualMeta(column);
                  return (
                    <div
                      className="gvn-mobile-category"
                      key={column.id}
                    >

                      <div className="gvn-mobile-category-title">
                        <div className={`gvn-category-icon ${meta.badgeClass}`}>
                          {meta.icon}
                        </div>

                        <span>{column.name}</span>
                      </div>

                      {column.services.map((service, index) => (
                        <a
                          key={service.slug || index}
                          href={`/services/${service.slug}`}
                          className="gvn-mobile-service-link"
                          onClick={(e) =>
                            handleNavClick(`/services/${service.slug}`, e)
                          }
                        >
                          <span className="gvn-mobile-service-left">
                            <span className="gvn-service-icon">
                              {getServiceRowIcon(service)}
                            </span>
                            <span>{service.title}</span>
                          </span>
                          <span className="gvn-mobile-arrow" aria-hidden="true">›</span>
                        </a>
                      ))}

                    </div>
                  );
                })}

              </div>

            </div>

          </div>

          <a
            href="/portfolio"
            className={`gvn-mobile-link ${isActive('/portfolio') ? 'active' : ''
              }`}
            onClick={(e) => handleNavClick('/portfolio', e)}
          >
            Portfolio
          </a>

          <a
            href="/pricing"
            className={`gvn-mobile-link ${isActive('/pricing') ? 'active' : ''
              }`}
            onClick={(e) => handleNavClick('/pricing', e)}
          >
            Pricing
          </a>

          <a
            href="/about"
            className={`gvn-mobile-link ${isActive('/about') ? 'active' : ''
              }`}
            onClick={(e) => handleNavClick('/about', e)}
          >
            About Us
          </a>

        </div>

        {/* MOBILE CTA */}

        <div className="gvn-mobile-cta">

          <a
            href="/contact#booking-step-panel"
            className="gvn-book-button"
            onClick={(e) => handleNavClick('/contact#booking-step-panel', e)}
          >
            <span>Book a Call</span>
            <ArrowIcon />
          </a>

          <p>
            Ready to build something extraordinary?
          </p>

        </div>

      </div>
    </>
  );
};

export default Navbar;