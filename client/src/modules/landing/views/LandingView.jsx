import React from 'react';
import '../../../assets/styles/Landing.css';

// Controller
import { useLandingController } from '../controllers/useLandingController';

// Components
import LandingHeader from '../components/LandingHeader';
import HeroSection from '../components/HeroSection';
import ValueStrip from '../components/ValueStrip';
import FeaturesSection from '../components/FeaturesSection';
import HowItWorksSection from '../components/HowItWorksSection';
import InfraSection from '../components/InfraSection';
import AdminSection from '../components/AdminSection';
import OwnershipSection from '../components/OwnershipSection';
import IndustriesSection from '../components/IndustriesSection';
import ComparisonSection from '../components/ComparisonSection';
import FaqSection from '../components/FaqSection';
import FinalCtaSection from '../components/FinalCtaSection';
import LandingFooter from '../components/LandingFooter';

export default function LandingView({ onExploreTemplates, isAuth, projects = [] }) {
  const {
    isMobileMenuOpen,
    toggleMobileMenu,
    closeMobileMenu,
    activeCategory,
    setActiveCategory,
    openFaqIndices,
    toggleFaq,
    scrollToSection,
    handleExploreClick
  } = useLandingController({ onExploreTemplates });

  return (
    <div className="landing-page" id="top">
      <LandingHeader
        isMobileMenuOpen={isMobileMenuOpen}
        toggleMobileMenu={toggleMobileMenu}
        closeMobileMenu={closeMobileMenu}
        scrollToSection={scrollToSection}
        onExploreClick={handleExploreClick}
        isAuth={isAuth}
      />

      <main>
        <HeroSection
          onExploreClick={handleExploreClick}
          scrollToSection={scrollToSection}
        />

        <ValueStrip />

        <FeaturesSection />

        <HowItWorksSection />

        <InfraSection />

        <AdminSection />

        <OwnershipSection />

        <IndustriesSection onExploreClick={handleExploreClick} />

        <ComparisonSection />

        <FaqSection
          openFaqIndices={openFaqIndices}
          toggleFaq={toggleFaq}
        />

        <FinalCtaSection
          onExploreClick={handleExploreClick}
          scrollToSection={scrollToSection}
        />
      </main>

      <LandingFooter
        scrollToSection={scrollToSection}
        onExploreClick={handleExploreClick}
      />
    </div>
  );
}
