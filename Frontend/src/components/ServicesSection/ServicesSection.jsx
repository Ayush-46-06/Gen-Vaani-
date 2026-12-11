import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FiChevronRight, FiArrowRight } from 'react-icons/fi';
import { getServicesApi } from '../../services/serviceApi';
import { getCategoriesApi, DEFAULT_CATEGORIES } from '../../services/categoryApi';
import {
  DEFAULT_SERVICE_CATALOG,
  groupServicesIntoCategories,
} from '../../data/defaultServiceCatalog';
import { getCategoryVisualMeta, getServiceRowIcon } from '../../utils/serviceMenuMeta';
import './ServicesSection.css';

const ServicesSection = () => {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [services, setServices] = useState(DEFAULT_SERVICE_CATALOG);

  useEffect(() => {
    let isMounted = true;

    const loadCatalog = () => {
      Promise.all([getCategoriesApi(), getServicesApi()])
        .then(([categoryRes, serviceRes]) => {
          if (!isMounted) return;

          if (
            categoryRes?.success &&
            Array.isArray(categoryRes.categories) &&
            categoryRes.categories.length > 0
          ) {
            setCategories(categoryRes.categories);
          }

          if (
            serviceRes?.success &&
            Array.isArray(serviceRes.services) &&
            serviceRes.services.length > 0
          ) {
            setServices(serviceRes.services);
          }
        })
        .catch((err) => console.warn('ServicesSection fetch error:', err));
    };

    loadCatalog();
    window.addEventListener('gv-catalog-updated', loadCatalog);

    return () => {
      isMounted = false;
      window.removeEventListener('gv-catalog-updated', loadCatalog);
    };
  }, []);

  const serviceColumns = useMemo(
    () => groupServicesIntoCategories(categories, services),
    [categories, services]
  );

  return (
    <section className="services-section" id="services">
      {/* Wave transition from Tech Stack (dark) to Services (light) */}
      <div className="wave-divider wave-top">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path fill="#f8fafc" d="M0,60 C320,120 420,0 720,60 C1020,120 1120,0 1440,60 L1440,120 L0,120 Z"></path>
        </svg>
      </div>

      <div className="services-container">
        <div className="services-header">
          <span className="services-subtitle">OUR SERVICES</span>
          <h2 className="services-title">
            Services That Fit <span className="text-accent">Your Needs</span>
          </h2>
          <p className="services-lead">
            End-to-end digital solutions to design, build, grow, and support your business across Australia.
          </p>
        </div>

        <div className="services-categories-grid">
          {serviceColumns.map((column) => {
            const meta = getCategoryVisualMeta(column);
            const anchorSlug = (column.slug || column.name || '')
              .toLowerCase()
              .trim()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-|-$/g, '');

            return (
              <article
                className="srv-category-card"
                id={anchorSlug ? `service-category-${anchorSlug}` : undefined}
                key={column.id}
              >
                {/* Illustrated 3D Dark-Navy Header Banner */}
                <div className="srv-card-banner" aria-hidden="true">
                  <img
                    src={meta.bannerImage}
                    alt=""
                    className="srv-card-banner-img"
                    loading="lazy"
                  />
                </div>

                {/* Elevated White Body */}
                <div className="srv-card-body">
                  {/* Category Header */}
                  <div className="srv-cat-header">
                    <span className="srv-cat-header-left">
                      <span className={`srv-cat-badge ${meta.badgeClass}`} aria-hidden="true">
                        {meta.icon}
                      </span>
                      <span className="srv-cat-title">{column.name}</span>
                    </span>
                  </div>

                  {/* Individual Service Links (Always open on all viewports) */}
                  <div className="srv-links-list">
                    {column.services.length > 0 ? (
                      column.services.map((service, idx) => (
                        <Link
                          key={service._id || service.id || service.slug || idx}
                          to={`/services/${service.slug}`}
                          className="srv-link-row"
                        >
                          <span className="srv-link-left">
                            <span className="srv-link-icon" aria-hidden="true">
                              {getServiceRowIcon(service)}
                            </span>
                            <span className="srv-link-name">{service.title}</span>
                          </span>
                          <FiChevronRight className="srv-link-arrow" aria-hidden="true" />
                        </Link>
                      ))
                    ) : (
                      <span className="srv-empty-note">Services coming soon</span>
                    )}
                  </div>

                  {meta.tagline && (
                    <p className="srv-cat-tagline">{meta.tagline}</p>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <div className="services-bottom-cta">
          <Link to="/pricing" className="services-pricing-link">
            <span>Compare Packages &amp; Pricing</span>
            <FiArrowRight aria-hidden="true" />
          </Link>
          <Link to="/contact#booking-step-panel" className="services-call-link">
            <span>Book a Call</span>
            <FiArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
