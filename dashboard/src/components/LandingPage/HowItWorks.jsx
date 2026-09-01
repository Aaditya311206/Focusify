import React from 'react';

function HowItWorks() {
  return (
    <section className="py-32 bg-surface-container-low px-6 md:px-16">
      <div className="max-w-7xl mx-auto">
        <h2 className="font-display-lg text-3xl md:text-4xl text-center font-bold mb-20 text-primary">Three steps to clarity.</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
          <div className="text-center group">
            <div className="w-16 h-16 rounded-full bg-white border border-outline-variant/30 flex items-center justify-center mx-auto mb-8 font-display-lg text-xl font-bold group-hover:bg-primary group-hover:text-white transition-colors duration-300">1</div>
            <h3 className="font-headline-md text-lg font-bold mb-4 text-primary">Install</h3>
            <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">Add the Nirvana extension to Chrome, Brave, or Edge in seconds.</p>
          </div>
          <div className="text-center group">
            <div className="w-16 h-16 rounded-full bg-white border border-outline-variant/30 flex items-center justify-center mx-auto mb-8 font-display-lg text-xl font-bold group-hover:bg-primary group-hover:text-white transition-colors duration-300">2</div>
            <h3 className="font-headline-md text-lg font-bold mb-4 text-primary">Choose</h3>
            <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">Select your primary distractors or choose a focus template.</p>
          </div>
          <div className="text-center group">
            <div className="w-16 h-16 rounded-full bg-white border border-outline-variant/30 flex items-center justify-center mx-auto mb-8 font-display-lg text-xl font-bold group-hover:bg-primary group-hover:text-white transition-colors duration-300">3</div>
            <h3 className="font-headline-md text-lg font-bold mb-4 text-primary">Flow</h3>
            <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">Enter a state of deep focus and get your best work done.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
