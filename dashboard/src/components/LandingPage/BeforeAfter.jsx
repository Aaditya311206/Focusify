import React from 'react';

function BeforeAfter() {
  return (
    <section className="py-32 bg-surface-container-low px-6 md:px-16" id="action">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-display-lg text-3xl md:text-4xl text-primary font-bold mb-4">The Nirvana Effect</h2>
          <p className="font-body-md text-base text-on-surface-variant max-w-xl mx-auto">
            Reclaim your mental bandwidth by stripping away the noise designed to keep you clicking.
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Before */}
          <div className="flex flex-col">
            <p className="font-label-md text-sm text-on-surface-variant mb-4 flex items-center gap-2 font-medium">
              <span className="material-symbols-outlined text-[16px] text-red-500 font-bold">close</span> Before
            </p>
            <div className="flex-grow border border-outline-variant/30 bg-white rounded-xl overflow-hidden grayscale-[0.2]">
              <div 
                className="w-full h-[400px] bg-cover bg-center opacity-60" 
                style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuCjm8i8qH3OiQt4oqdN09JzMMH6OHYk0qnv-qspW_NrDj3jsKXQa54ctS82MOPdFW67lXYfapvBIL02rE9qPvQONLAeBXZJwYvIoLed67EGQ_XfNiIfUt8Kpk9GU77fAKnCIDGFbWj3tdwUhe5ZX9Kvmq74I_ZHb6DK5d_QxbVts9pEpyRGFDBRUKj9i13OiqUFC0OWZ30ate9OiU1F37ECkbKcnQlNJCQFC3Gp_P2GC2Kf90y7hW3810JzT1uADrDSmlSZATQNVhw')` }}
              ></div>
              <div className="p-6 bg-white border-t border-outline-variant/20">
                <p className="font-body-md text-base text-primary font-bold mb-1">Addictive Feeds &amp; Noise</p>
                <p className="font-label-sm text-xs text-on-surface-variant">Recommended content specifically designed to hijack your dopamine loop.</p>
              </div>
            </div>
          </div>
          
          {/* After */}
          <div className="flex flex-col">
            <p className="font-label-md text-sm text-primary mb-4 flex items-center gap-2 font-bold">
              <span className="material-symbols-outlined text-[16px] text-secondary font-bold">check</span> After
            </p>
            <div className="flex-grow border border-outline-variant/30 bg-white rounded-xl overflow-hidden shadow-2xl">
              <div 
                className="w-full h-[400px] bg-cover bg-center" 
                style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuAujzPqt0fSswp93AlyvZD_KiH8HWzF__lvMZCVrzupORI6lhO4TsY_5OqsZlYQPxndC4Ocwhv-bZI88_RfUcOgi6d4IcK2OjxIGWjDdM-Vl2rgbQ_dglTerx8GagcQUwzwYB5udrXPe3sdHSbh3GnZUW3omw76XPD3Kf244MH_700nQj-f21dREbOV5bHZzv3GC9zAkGhSnrjaA_K5HKOhV3qq_ThPWzk_LqDKdcshi2kKodu13A_goCe6arNhm2srnwNk6VjgAz4')` }}
              ></div>
              <div className="p-6 bg-white border-t border-outline-variant/20">
                <p className="font-body-md text-base text-primary font-bold mb-1">Pure Intentional Flow</p>
                <p className="font-label-sm text-xs text-on-surface-variant">The content you came for, and absolutely nothing else. Clean and undisturbed.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default BeforeAfter;
