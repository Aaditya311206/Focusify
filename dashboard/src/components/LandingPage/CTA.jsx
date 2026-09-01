import React from 'react';

function CTA({ onExplore }) {
  return (
    <section className="py-40 bg-surface text-center px-6">
      <div className="max-w-3xl mx-auto">
        <h2 className="font-display-lg text-4xl md:text-5xl font-extrabold text-primary mb-8 tracking-tight">Ready for true focus?</h2>
        <p className="font-body-lg text-lg text-on-surface-variant mb-12">Join 50,000+ professionals reclaiming their time today.</p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button 
            onClick={onExplore}
            className="w-full sm:w-auto bg-primary text-on-primary px-10 py-5 rounded-[12px] font-label-md text-sm font-semibold hover:opacity-90 shadow-xl transition-all cursor-pointer"
          >
            Get Nirvana for Chrome
          </button>
          <a 
            href="mailto:enterprise@nirvana.app"
            className="w-full sm:w-auto border border-outline-variant text-primary px-10 py-5 rounded-[12px] font-label-md text-sm font-semibold hover:bg-surface-container-low transition-all text-center"
          >
            Contact Enterprise
          </a>
        </div>
        <p className="mt-8 text-xs text-on-surface-variant opacity-60 font-medium">No credit card required. Free 14-day trial.</p>
      </div>
    </section>
  );
}

export default CTA;
