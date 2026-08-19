import React from 'react';
import Navbar from '../components/landing/Navbar';
import HeroSection from '../components/landing/HeroSection';
import FeaturesSection from '../components/landing/FeaturesSection';
import HowItWorksSection from '../components/landing/HowItWorksSection';
import GISMappingSection from '../components/landing/GISMappingSection';
import DroneMonitoringSection from '../components/landing/DroneMonitoringSection';
import AIClusteringSection from '../components/landing/AIClusteringSection';
import BeneficiarySchemesSection from '../components/landing/BeneficiarySchemesSection';
import TestimonialsSection from '../components/landing/TestimonialsSection';
import StatisticsSection from '../components/landing/StatisticsSection';
import TechStackSection from '../components/landing/TechStackSection';
import FAQSection from '../components/landing/FAQSection';
import ContactSection from '../components/landing/ContactSection';
import Footer from '../components/landing/Footer';
import { MouseGlow } from '../components/ui/Interactions';

const LandingPage = () => {
  return (
    <div className="bg-slate-50 dark:bg-surface-container-lowest min-h-screen overflow-x-hidden transition-colors duration-500">
      <MouseGlow />
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <GISMappingSection />
      <DroneMonitoringSection />
      <AIClusteringSection />
      <BeneficiarySchemesSection />
      <TestimonialsSection />
      <StatisticsSection />
      <TechStackSection />
      <FAQSection />
      <ContactSection />
      <Footer />
    </div>
  );
};

export default LandingPage;
