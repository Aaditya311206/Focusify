import React from 'react';

function Hero({ onExplore }) {
  return (
    <section className="relative pt-32 pb-32 overflow-hidden px-6 md:px-16">
      <div className="max-w-7xl mx-auto text-center">
        <h1 className="font-display-lg text-4xl md:text-6xl font-extrabold max-w-4xl mx-auto mb-6 text-primary tracking-tight leading-tight">
          Your Browser. Finally Free from Distractions.
        </h1>
        <p className="font-body-lg text-lg max-w-2xl mx-auto mb-10 text-on-surface-variant">
          Nirvana removes distracting feeds, blocks time-wasting websites, simplifies cluttered pages, and helps you stay focused while studying, working, or building.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
          <button 
            onClick={onExplore}
            className="w-full sm:w-auto bg-primary text-on-primary px-8 py-4 rounded-[12px] font-label-md text-sm font-semibold hover:opacity-90 transition-all shadow-sm cursor-pointer"
          >
            Explore Dashboard
          </button>
          <a 
            href="#features"
            className="w-full sm:w-auto border border-outline-variant text-primary px-8 py-4 rounded-[12px] font-label-md text-sm font-semibold hover:bg-surface-container-low transition-all text-center"
          >
            See It in Action
          </a>
        </div>

        {/* Large Browser Mockup */}
        <div className="relative max-w-5xl mx-auto">
          <div className="border border-outline-variant/30 bg-surface-container-lowest rounded-xl overflow-hidden shadow-2xl shadow-black/[0.04]">
            {/* Browser Header */}
            <div className="bg-surface-container h-12 flex items-center px-4 gap-2 border-b border-outline-variant/20">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-outline-variant"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-outline-variant"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-outline-variant"></div>
              </div>
              <div className="mx-auto bg-surface-container-low px-4 py-1 rounded-md text-[11px] text-on-surface-variant w-1/2 text-left flex items-center gap-2">
                <span className="material-symbols-outlined text-[14px]">lock</span> nirvana.app/workspace
              </div>
            </div>
            {/* Canvas */}
            <div className="aspect-video relative overflow-hidden bg-surface-container-low">
              <div 
                className="w-full h-full bg-cover bg-center opacity-85" 
                style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuAdlvK0S8ZX5QKkwguOsxZxuVxNLQGbm04qHHB5JjFLhCWDMUNWefS2RuvdVbcQw0yEOQ24rbGDle2aIUglstWd7QffvVNaoNz8Rme0TiNHA8IeuEBUe73i8_ztFOcE_cl-KlEDg97w6uwfYcoPWLHGb8wrOaGSMdrV_FkZ-0gt3IPmLdVAmvwGAVzf1_kSpqBmjVsu9k9fnO1_A-eQrI9aTKJfCgXq7TuBho6ka9aXL2qktJUtbJnwXiseppPVqHoKt66udmJZGKo')` }}
              ></div>
              
              {/* Floating UI Badges */}
              <div 
                className="absolute top-10 left-10 p-4 bg-white/95 backdrop-blur shadow-2xl rounded-xl border border-outline-variant/30 flex items-center gap-3 animate-bounce" 
                style={{ animationDuration: '3s' }}
              >
                <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container">
                  <span className="material-symbols-outlined text-secondary">timer</span>
                </div>
                <div className="text-left">
                  <p className="font-label-sm text-[10px] uppercase text-on-surface-variant font-semibold">Time Saved Today</p>
                  <p className="font-display-lg text-lg text-primary font-bold">2h 14m</p>
                </div>
              </div>
              
              <div className="absolute bottom-10 right-10 p-4 bg-primary text-white shadow-2xl rounded-xl border border-white/10 flex items-center gap-3 animate-pulse">
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
                <div className="text-left">
                  <p className="font-label-sm text-[10px] uppercase opacity-70 font-semibold">Focus Session</p>
                  <p className="font-label-md text-xs font-semibold">Deep Work Active</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
