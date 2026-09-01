import React from 'react';

function Features() {
  return (
    <section className="py-32 px-6 md:px-16 bg-surface" id="features">
      <div className="max-w-7xl mx-auto space-y-40">
        {/* Feature 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="order-2 lg:order-1">
            <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-4 overflow-hidden shadow-inner">
              <div 
                className="aspect-video bg-cover bg-center rounded-xl" 
                style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuBFQ2RVXxqBand8EP_ezOGjVFh6bMnYe-_o_v9lSOZMQvamITokrIaDb_sXeAkdF1TX0AX6nN9-RPuksTEC4FAdusCmCek-9M1XSMkZGv2mXOA5QRhlZEib_Y1z3DAf3DH5gLtTX40v5mmDx9hwdMdeQlGF3P3lf0-pTp9z-WoqcaqX4v3E51HRAvZgJzubdsvhagm9DQnGSpWkrXjT8sjn3YKxBoQ8nS2jhkj0TFm5UJ5lgJdHWCGaAfcyt-TMPfkMAXgz1Wj-YRk')` }}
              ></div>
            </div>
          </div>
          <div className="order-1 lg:order-2 space-y-6">
            <div className="inline-block px-3 py-1 bg-stone-100 dark:bg-stone-800 rounded-full font-label-sm text-xs text-on-surface-variant font-semibold">
              Focus Core
            </div>
            <h3 className="font-display-lg text-3xl font-extrabold text-primary">Block Distracting Websites</h3>
            <p className="font-body-lg text-base text-on-surface-variant leading-relaxed">
              Set your boundaries. Choose which sites to block during focus hours, or let Nirvana's intelligent engine automatically identify time-sinks based on your behavior.
            </p>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 font-body-md text-sm text-primary">
                <span className="material-symbols-outlined text-secondary pt-0.5 text-lg font-bold">verified</span>
                <span>Hard-blocking during focus sessions</span>
              </li>
              <li className="flex items-start gap-2 font-body-md text-sm text-primary">
                <span className="material-symbols-outlined text-secondary pt-0.5 text-lg font-bold">verified</span>
                <span>Custom redirect pages to keep you on track</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Feature 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center" id="zen">
          <div className="space-y-6">
            <div className="inline-block px-3 py-1 bg-stone-100 dark:bg-stone-800 rounded-full font-label-sm text-xs text-on-surface-variant font-semibold">
              Algorithmic Zen
            </div>
            <h3 className="font-display-lg text-3xl font-extrabold text-primary">Hide Addictive Feeds</h3>
            <p className="font-body-lg text-base text-on-surface-variant leading-relaxed">
              Keep the functionality, lose the temptation. Nirvana selectively hides recommendation feeds, comments sections, and 'Up Next' queues on the world's most popular platforms.
            </p>
            <div className="flex gap-4">
              <div className="px-4 py-2 bg-surface-container border border-outline-variant/30 rounded-lg text-sm text-on-surface-variant font-medium">LinkedIn</div>
              <div className="px-4 py-2 bg-surface-container border border-outline-variant/30 rounded-lg text-sm text-on-surface-variant font-medium">YouTube</div>
              <div className="px-4 py-2 bg-surface-container border border-outline-variant/30 rounded-lg text-sm text-on-surface-variant font-medium">Reddit</div>
            </div>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-4 overflow-hidden shadow-inner">
            <div 
              className="aspect-video bg-cover bg-center rounded-xl" 
              style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuBgq3y647ncGJS8efHmX8KIJDivwromvTXCp06ZGXcW7iszcJ1pzJgvEZpg6BkRTeIUnLnB8mo2fv4TYQIam3vd7YG7KVaAnzH7qMlfLTg-vZeWmqQMdbw7GemSqdh2aZIdnxY__LPt3ia2w7IUe9bSEiwXQyJtAdbzM3h4xGyX-wTkxjnKan-RscmbW88FJKw83RQbYdHS1nYu1sOR8_ykork8MkwDNDcfd55-Cp1okswI8JyInYeZhPNq9mIuU9I_WgpKGywspl8')` }}
            ></div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Features;
