import React from 'react';

function BentoGrid({ onExplore }) {
  return (
    <section className="py-32 px-6 md:px-16 overflow-hidden" id="streaks">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end gap-8 mb-16">
          <div className="max-w-xl text-left">
            <h2 className="font-display-lg text-3xl md:text-4xl text-primary font-bold mb-4">The Command Center for Focus</h2>
            <p className="font-body-md text-base text-on-surface-variant leading-relaxed">
              Analyze your habits, track your streaks, and optimize your working hours with Nirvana's comprehensive dashboard.
            </p>
          </div>
          <button 
            onClick={onExplore}
            className="font-label-md text-sm font-semibold text-primary flex items-center gap-2 hover:underline cursor-pointer group"
          >
            Explore Dashboard 
            <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
          </button>
        </div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Chart area */}
          <div className="md:col-span-8 bg-surface-container-low border border-outline-variant/30 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
            <h4 className="font-label-md text-sm font-semibold text-on-surface-variant mb-6 text-left">Weekly Focus Hours</h4>
            <div 
              className="w-full h-[320px] md:h-[400px] bg-cover bg-center rounded-xl" 
              style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuA4b7zjP6KUZONg9qKT-17ZeVxylYJ9VG11s9FMmXwbFT7roKS3dlhvB4OOk0JWst4rsU2PnLxMknkD_47VPttlWHgqZraYDckzskcdC7Je0qj0BkbouQTKAb03fwCySWWYZcIVac7kPh28nRqqzSfZAMBWKgYsWolkiwaDK3RTH8-wC1rOyd919Z04VsvEckHbyL_uvl-xFr9m5Q5W6ZjUVpVAcBML4B5KItQyda04ZFxWVfTSY-OKCLQZFUXXYQBB8t87fmcT7oc')` }}
            ></div>
          </div>
          
          {/* Stats area */}
          <div className="md:col-span-4 flex flex-col gap-6">
            {/* Streak Card */}
            <div className="flex-1 bg-secondary-container text-on-secondary-container border border-outline-variant/30 rounded-2xl p-8 flex flex-col justify-between text-left min-h-[200px]">
              <span className="material-symbols-outlined text-5xl">local_fire_department</span>
              <div>
                <p className="text-6xl font-display-lg font-bold mb-2">12</p>
                <p className="font-label-md text-xs uppercase tracking-wider font-semibold opacity-85">Day Focus Streak</p>
              </div>
            </div>
            
            {/* Blocked Sites Card */}
            <div className="flex-1 bg-surface-container-high border border-outline-variant/30 rounded-2xl p-8 text-left">
              <h4 className="font-label-md text-sm font-semibold text-on-surface-variant mb-6">Top Blocked Sites</h4>
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-outline-variant/10 pb-2">
                  <span className="text-sm font-medium text-primary">youtube.com</span>
                  <span className="text-xs font-bold bg-white text-primary border border-outline-variant/20 px-2 py-1 rounded">42 times</span>
                </div>
                <div className="flex justify-between items-center border-b border-outline-variant/10 pb-2">
                  <span className="text-sm font-medium text-primary">twitter.com</span>
                  <span className="text-xs font-bold bg-white text-primary border border-outline-variant/20 px-2 py-1 rounded">28 times</span>
                </div>
                <div className="flex justify-between items-center pb-1">
                  <span className="text-sm font-medium text-primary">news.ycombinator.com</span>
                  <span className="text-xs font-bold bg-white text-primary border border-outline-variant/20 px-2 py-1 rounded">14 times</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default BentoGrid;
