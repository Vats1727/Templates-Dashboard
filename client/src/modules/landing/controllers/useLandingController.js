// useLandingController.js — Custom controller hook for Landing View interactivity

import { useState, useCallback } from 'react';

export function useLandingController({ onExploreTemplates }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [openFaqIndices, setOpenFaqIndices] = useState([0]); // First FAQ open by default

  const toggleMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(prev => !prev);
  }, []);

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  const toggleFaq = useCallback((index) => {
    setOpenFaqIndices(prev => {
      if (prev.includes(index)) {
        return prev.filter(i => i !== index);
      } else {
        return [...prev, index];
      }
    });
  }, []);

  const scrollToSection = useCallback((sectionId) => {
    setIsMobileMenuOpen(false);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleExploreClick = useCallback(() => {
    setIsMobileMenuOpen(false);
    if (onExploreTemplates) {
      onExploreTemplates();
    }
  }, [onExploreTemplates]);

  return {
    isMobileMenuOpen,
    toggleMobileMenu,
    closeMobileMenu,
    activeCategory,
    setActiveCategory,
    openFaqIndices,
    toggleFaq,
    scrollToSection,
    handleExploreClick
  };
}
