import React from 'react';

function Testimonials() {
  const reviews = [
    {
      text: `"Nirvana changed how I browse. I finally feel in control of my attention again. It's the digital detox I didn't know I needed."`,
      author: 'Elena V.',
      role: 'Writer',
      initials: 'EV'
    },
    {
      text: `"The daily focus scores are addictive in the best way possible. I've increased my billable hours by 30% since installing it."`,
      author: 'Marcus C.',
      role: 'Developer',
      initials: 'MC'
    },
    {
      text: `"Most focus tools are too aggressive or too ugly. Nirvana feels like a luxury watch for your productivity. Pure elegance."`,
      author: 'Sarah H.',
      role: 'Designer',
      initials: 'SH'
    }
  ];

  return (
    <section className="py-32 px-6 md:px-16 bg-surface">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.map((review, idx) => (
            <div key={idx} className="p-10 border border-outline-variant/30 bg-white rounded-2xl flex flex-col justify-between italic text-on-surface-variant text-base leading-relaxed text-left shadow-sm">
              <p>{review.text}</p>
              <div className="mt-12 not-italic font-label-md text-sm text-primary flex items-center gap-3 font-semibold">
                <div className="w-10 h-10 rounded-full bg-stone-100 dark:bg-stone-800 text-primary flex items-center justify-center font-bold">
                  {review.initials}
                </div>
                <div>
                  <p className="text-primary font-bold">{review.author}</p>
                  <p className="text-xs text-on-surface-variant font-medium">{review.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
