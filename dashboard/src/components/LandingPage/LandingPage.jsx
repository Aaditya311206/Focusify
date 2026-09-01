import React, { useEffect } from 'react';
import Navbar from './Navbar';
import Hero from './Hero';
import BeforeAfter from './BeforeAfter';
import Features from './Features';
import Showcase from './Showcase';
import BentoGrid from './BentoGrid';
import HowItWorks from './HowItWorks';
import Testimonials from './Testimonials';
import CTA from './CTA';
import Footer from './Footer';

function LandingPage({ onExplore }) {
  useEffect(() => {
    // Intersection Observer for Scroll Reveal
    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.1
    };

    const revealElements = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    }, observerOptions);

    revealElements.forEach(el => observer.observe(el));

    // Dynamic Header Blur/Shadow on Scroll
    const handleScroll = () => {
      const header = document.querySelector('header');
      if (header) {
        if (window.scrollY > 20) {
          header.classList.add('shadow-md');
        } else {
          header.classList.remove('shadow-md');
        }
      }
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#fdf8f8] text-[#1c1b1b] font-sans selection:bg-secondary/20 antialiased overflow-x-hidden">
      {/* Top Navbar */}
      <Navbar onExplore={onExplore} />

      <main className="pt-20">
        {/* Hero Section */}
        <div className="reveal">
          <Hero onExplore={onExplore} />
        </div>

        {/* Before & After Comparison */}
        <div className="reveal">
          <BeforeAfter />
        </div>

        {/* Editorial Features */}
        <div className="reveal">
          <Features />
        </div>

        {/* Extension Showcase */}
        <div className="reveal">
          <Showcase />
        </div>

        {/* Bento Grid Command Center */}
        <div className="reveal">
          <BentoGrid onExplore={onExplore} />
        </div>

        {/* How It Works */}
        <div className="reveal">
          <HowItWorks />
        </div>

        {/* Testimonials */}
        <div className="reveal">
          <Testimonials />
        </div>

        {/* Final CTA */}
        <div className="reveal">
          <CTA onExplore={onExplore} />
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default LandingPage;
