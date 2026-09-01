import React from 'react';

function Navbar({ onExplore }) {
  return (
    <header className="fixed top-0 w-full z-50 bg-surface/90 backdrop-blur-md border-b border-outline-variant/30">
      <div className="flex justify-between items-center h-20 px-4 md:px-16 max-w-7xl mx-auto">
        <div className="font-display-lg text-2xl tracking-tighter text-primary font-bold">Nirvana</div>
        <nav className="hidden md:flex items-center gap-8">
          <a className="font-label-md text-sm text-primary font-semibold border-b-2 border-primary pb-1" href="#features">Features</a>
          <a className="font-label-md text-sm text-on-surface-variant hover:text-primary transition-colors" href="#zen">Zen Mode</a>
          <a className="font-label-md text-sm text-on-surface-variant hover:text-primary transition-colors" href="#streaks">Analytics</a>
        </nav>
        <div className="flex items-center gap-4">
          <button 
            onClick={onExplore}
            className="bg-primary text-on-primary px-6 py-3 rounded-[12px] font-label-md text-sm hover:opacity-80 transition-all active:scale-95 duration-150 cursor-pointer"
          >
            Open Dashboard
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
