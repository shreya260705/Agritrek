import React from 'react';
import { Link as ScrollLink } from 'react-scroll';
import { Leaf, Send, Globe, Mail, Phone, MessageSquare } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 dark:bg-black text-white pt-20 pb-10 transition-colors duration-500 border-t border-slate-800 dark:border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 lg:col-span-1">
            <div className="flex items-center gap-2 mb-6">
              <Leaf className="text-emerald-500 dark:text-primary" size={28} />
              <span className="text-2xl font-black tracking-tighter text-white uppercase">Agri-Trek</span>
            </div>
            <p className="text-slate-400 dark:text-on-surface-variant text-sm mb-6 leading-relaxed">
              Empowering the agricultural ecosystem with AI-driven insights, precision land management, and seamless government integrations.
            </p>
            <div className="flex gap-4">
              {[Globe, Mail, Phone, MessageSquare].map((Icon, idx) => (
                <a key={idx} href="#" className="w-10 h-10 rounded-full bg-slate-800 dark:bg-white/5 flex items-center justify-center hover:bg-emerald-500 hover:text-white dark:hover:bg-primary dark:hover:text-black transition-all">
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-6 text-white uppercase tracking-wider text-sm">Quick Links</h4>
            <ul className="space-y-4">
              {['Features', 'How it Works', 'Beneficiary Schemes', 'Contact'].map((item, idx) => (
                <li key={idx}>
                  <ScrollLink 
                    to={item.toLowerCase().replace(/\s+/g, '')} 
                    smooth={true} 
                    duration={800} 
                    className="text-slate-400 dark:text-on-surface-variant hover:text-emerald-400 dark:hover:text-primary transition-colors cursor-pointer text-sm"
                  >
                    {item}
                  </ScrollLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-6 text-white uppercase tracking-wider text-sm">Legal & Support</h4>
            <ul className="space-y-4">
              {['Privacy Policy', 'Terms of Service', 'Support Center', 'API Documentation'].map((item, idx) => (
                <li key={idx}>
                  <a href="#" className="text-slate-400 dark:text-on-surface-variant hover:text-emerald-400 dark:hover:text-primary transition-colors text-sm">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-6 text-white uppercase tracking-wider text-sm">Newsletter</h4>
            <p className="text-slate-400 dark:text-on-surface-variant text-sm mb-4">Subscribe to get the latest updates on agricultural tech.</p>
            <div className="flex bg-slate-800 dark:bg-white/5 rounded-lg overflow-hidden border border-slate-700 dark:border-white/10 p-1">
              <input 
                type="email" 
                placeholder="Email address" 
                className="bg-transparent border-none outline-none px-4 py-2 w-full text-white text-sm focus:ring-0"
              />
              <button className="bg-emerald-500 dark:bg-primary text-white dark:text-black px-4 py-2 rounded-md hover:bg-emerald-600 dark:hover:brightness-110 transition-colors">
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 dark:border-white/10 text-center flex flex-col md:flex-row justify-between items-center">
          <p className="text-slate-500 dark:text-on-surface-variant text-sm mb-4 md:mb-0">
            &copy; {new Date().getFullYear()} Agri-Trek Platform. All rights reserved.
          </p>
          <div className="text-slate-500 dark:text-on-surface-variant text-sm">
            Designed for the future of farming.
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
