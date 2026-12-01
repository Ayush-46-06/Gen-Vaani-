
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import aboutHeroImage from '../../assets/image copy.webp';
import './AboutSection.css';

const AboutSection = () => {
  const eyebrowRef = useRef(null);
  const bottomRef = useRef(null);
  const [isEyebrowInView, setIsEyebrowInView] = useState(false);
  const [isBottomInView, setIsBottomInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === eyebrowRef.current) {
            setIsEyebrowInView(entry.isIntersecting);
          } else if (entry.target === bottomRef.current) {
            setIsBottomInView(entry.isIntersecting);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    const currentEyebrow = eyebrowRef.current;
    const currentBottom = bottomRef.current;

    if (currentEyebrow) observer.observe(currentEyebrow);
    if (currentBottom) observer.observe(currentBottom);

    return () => {
      if (currentEyebrow) observer.unobserve(currentEyebrow);
      if (currentBottom) observer.unobserve(currentBottom);
    };
  }, []);

  return (
    <section className="about-section-grid" id="about">
      <div className="about-container">
        {/* Main About Layout */}
        <div className="about-main-grid">

          {/* Left Content */}
          <div className="about-content">

            <div className={`about-eyebrow ${isEyebrowInView ? 'is-in-view' : ''}`} ref={eyebrowRef}>
              <span className="about-eyebrow-line" />
              <span>WHO WE ARE</span>
            </div>

            <h2 className="about-heading">
              We turn bold ideas
              <br />
              into <span>digital impact.</span>
            </h2>

            <p className="about-intro">
              Technology should do more than work. It should move
              businesses forward, create meaningful experiences, and
              open doors to new possibilities.
            </p>

            <p className="about-description">
              Based in Canberra, Australia, GenVaani brings together
              technology, creativity, and strategic thinking to deliver
              website development, reliable IT support, and digital
              marketing that solve real business challenges.
            </p>

            <p className="about-description">
              We partner with ambitious startups and established
              organisations across Australia—combining conversion-focused
              design, Microsoft 365 &amp; Google Workspace IT solutions, and
              growth-driven engineering built for today and ready for tomorrow.
            </p>

            <div className="about-actions">
              <Link to="/about" className="about-primary-btn">
                Discover our story
                <span className="about-btn-arrow">↗</span>
              </Link>

              <span className="about-actions-note">
                Built around your vision.
              </span>
            </div>

            {/* Mini highlights */}
            <div className="about-highlights">
              <div className="about-highlight">
                <span className="about-highlight-dot" />
                <span>Strategy-led thinking</span>
              </div>

              <div className="about-highlight">
                <span className="about-highlight-dot" />
                <span>Design meets technology</span>
              </div>

              <div className="about-highlight">
                <span className="about-highlight-dot" />
                <span>Built for growth</span>
              </div>
            </div>
          </div>

          {/* Right Visual */}
          <div className="about-visual">

            <div className="about-visual-glow" />

            <div className="about-image-frame">
              <img
                src={aboutHeroImage}
                alt="GenVaani bringing technology, creativity and innovation together"
                className="about-image-img"
                loading="lazy"
                decoding="async"
              />

              <div className="about-image-shade" />

              {/* <div className="about-image-top-label"> */}
                {/* <span className="about-live-dot" /> */}
                {/* INNOVATION IN MOTION */}
              {/* </div> */}

              <div className="about-image-caption">
                {/* <span className="about-caption-label">
                  OUR APPROACH
                </span> */}

                <h3>
                  Think beyond.
                  <br />
                  Build what matters.
                </h3>

                <p>
                  Purposeful ideas. Thoughtful design. Real-world impact.
                </p>
              </div>
            </div>

            {/* Floating decorative element */}
            <Link
              to="/about"
              className="about-floating-card"
              aria-label="Learn more about our work"
            >
              <div className="about-floating-icon">✳</div>

              <div>
                <span className="about-floating-title">
                  Ideas into reality
                </span>
                <span className="about-floating-subtitle">
                  Powered by innovation
                </span>
              </div>

              <span className="about-floating-arrow">↗</span>
            </Link>

            <div className="about-visual-index">
              {/* <span>GV.</span> */}
              {/* <span>CREATING WHAT'S NEXT</span> */}
            </div>
          </div>
        </div>

        {/* Bottom Statement */}
        <div className="about-bottom">
          <div className={`about-bottom-index ${isBottomInView ? 'is-in-view' : ''}`} ref={bottomRef}>
            <span className="about-bottom-index-line" />
            <span>OUR PHILOSOPHY</span>
          </div>

          <div className="about-bottom-content">
            <h3>
              The right blend of{' '}
              <span>engineering</span>,{' '}
              <span>creativity</span> and{' '}
              <span>purpose.</span>
            </h3>

            <p>
              Because the best digital experiences don't just look
              different. They make a difference.
            </p>
          </div>

          <Link
            to="/about"
            className="about-bottom-symbol"
            aria-label="Learn more about our philosophy on the about page"
          >
            ↗
          </Link>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
