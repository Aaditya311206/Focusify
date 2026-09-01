import React, { useState } from 'react';

function Footer() {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      alert(`Subscribed: ${email}`);
      setEmail('');
    }
  };

  return (
    <footer className="bg-surface-container-low w-full py-16 border-t border-outline-variant/20 text-left">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 px-6 md:px-16 max-w-7xl mx-auto">
        <div className="space-y-4">
          <div className="font-display-lg text-2xl tracking-tighter text-primary font-bold">Nirvana</div>
          <p className="font-body-md text-sm text-on-surface-variant max-w-xs leading-relaxed">
            Building the future of conscious digital consumption.
          </p>
        </div>
        <div>
          <h5 className="font-label-md text-sm font-semibold text-primary mb-6">Product</h5>
          <ul className="space-y-4">
            <li><a className="font-label-sm text-xs text-on-surface-variant hover:text-primary transition-colors font-medium" href="#">Extension</a></li>
            <li><a className="font-label-sm text-xs text-on-surface-variant hover:text-primary transition-colors font-medium" href="#">Dashboard</a></li>
            <li><a className="font-label-sm text-xs text-on-surface-variant hover:text-primary transition-colors font-medium" href="#">Integrations</a></li>
          </ul>
        </div>
        <div>
          <h5 className="font-label-md text-sm font-semibold text-primary mb-6">Support</h5>
          <ul className="space-y-4">
            <li><a className="font-label-sm text-xs text-on-surface-variant hover:text-primary transition-colors font-medium" href="#">Security</a></li>
            <li><a className="font-label-sm text-xs text-on-surface-variant hover:text-primary transition-colors font-medium" href="#">Terms</a></li>
            <li><a className="font-label-sm text-xs text-on-surface-variant hover:text-primary transition-colors font-medium" href="#">Privacy</a></li>
          </ul>
        </div>
        <div>
          <h5 className="font-label-md text-sm font-semibold text-primary mb-6">Newsletter</h5>
          <p className="font-label-sm text-xs text-on-surface-variant mb-4 font-medium">Tips for digital calm.</p>
          <form onSubmit={handleSubscribe} className="flex">
            <input 
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-surface border border-outline-variant/30 rounded-l-[12px] px-4 py-2 w-full focus:ring-0 focus:border-secondary text-sm"
              required
            />
            <button type="submit" className="bg-primary text-white px-4 py-2 rounded-r-[12px] cursor-pointer flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </form>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 md:px-16 mt-16 pt-8 border-t border-outline-variant/10">
        <p className="font-label-sm text-xs text-on-surface-variant text-center font-medium">© 2024 Nirvana. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
