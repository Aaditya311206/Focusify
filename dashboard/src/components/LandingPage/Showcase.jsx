import React from 'react';

function Showcase() {
  return (
    <section className="py-32 bg-primary text-on-primary px-6 md:px-16">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
        <div className="space-y-8">
          <h2 className="font-display-lg text-4xl md:text-5xl font-extrabold mb-6 leading-tight">Always one click away.</h2>
          <p className="font-body-lg text-lg text-primary-fixed mb-10 opacity-80 leading-relaxed">
            The Nirvana extension lives in your toolbar, ready to guard your focus. Start sessions, check your daily score, and toggle distractions without leaving your current tab.
          </p>
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-4 border border-white/10 rounded-xl hover:bg-white/5 transition-colors group">
              <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-white">bolt</span>
              </div>
              <div className="text-left">
                <p className="font-label-md text-sm font-semibold">Instant Flow Mode</p>
                <p className="text-xs opacity-60">One click to block all pre-set distractions.</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 border border-white/10 rounded-xl hover:bg-white/5 transition-colors group">
              <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-white">leaderboard</span>
              </div>
              <div className="text-left">
                <p className="font-label-md text-sm font-semibold">Live Focus Score</p>
                <p className="text-xs opacity-60">Real-time feedback on your current session quality.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Extension Popup Mockup */}
        <div className="flex justify-center">
          <div className="w-[320px] bg-white rounded-2xl shadow-2xl p-6 text-charcoal border border-outline-variant/20">
            <div className="flex justify-between items-center mb-8">
              <span className="font-display-lg text-xl tracking-tighter text-primary font-bold">Nirvana</span>
              <span className="material-symbols-outlined text-on-surface-variant cursor-pointer">settings</span>
            </div>
            
            <div className="text-center mb-10 flex flex-col items-center">
              <div className="relative inline-block mb-4">
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle className="text-stone-100" cx="64" cy="64" fill="transparent" r="60" stroke="currentColor" strokeWidth="4"></circle>
                  <circle className="text-secondary" cx="64" cy="64" fill="transparent" r="60" stroke="currentColor" strokeDasharray="377" strokeDashoffset="22" strokeWidth="4"></circle>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display-lg text-2xl font-bold text-primary">94</span>
                  <span className="text-[10px] font-label-sm text-on-surface-variant uppercase font-semibold">Score</span>
                </div>
              </div>
              <h4 className="font-headline-md text-lg text-primary font-bold">Focusing Active</h4>
              <p className="text-xs text-on-surface-variant font-medium mt-1">24:12 remaining</p>
            </div>
            
            <button className="w-full bg-primary text-white py-4 rounded-xl font-label-md text-sm font-semibold mb-6 hover:opacity-90 cursor-pointer">
              End Session
            </button>
            
            <div className="space-y-4 border-t border-outline-variant/20 pt-6">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-primary">Auto-Blocker</span>
                <div className="w-10 h-5 bg-secondary rounded-full flex items-center px-1 cursor-pointer">
                  <div className="w-3 h-3 bg-white rounded-full translate-x-5 transition-transform"></div>
                </div>
              </div>
              <div className="flex justify-between items-center opacity-50">
                <span className="text-xs font-semibold text-primary">Smart Whitelist</span>
                <div className="w-10 h-5 bg-stone-200 rounded-full flex items-center px-1 cursor-pointer">
                  <div className="w-3 h-3 bg-white rounded-full transition-transform"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Showcase;
