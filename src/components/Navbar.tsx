import { motion } from 'motion/react';
import { Search, Moon, Sun, Bitcoin, Users, PieChart } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { Link, useLocation } from 'react-router-dom';

interface NavbarProps {
  onSearchOpen: () => void;
}

export default function Navbar({ onSearchOpen }: NavbarProps) {
  const location = useLocation();
  const isAuthPage = location.pathname === '/auth';
  const { theme, toggleTheme } = useTheme();

  const navLinks = [
    { name: 'Home', href: '/', id: 'home' },
    { name: 'Crypto', href: '/crypto', id: 'crypto', icon: <Bitcoin size={12} className="inline mr-1 text-[#F7931A]" /> },
    { name: 'Equities', href: '/equities', id: 'equities', icon: <PieChart size={12} className="inline mr-1" /> },
    { name: 'Billionaires', href: '/billionaires', id: 'billionaires', icon: <Users size={12} className="inline mr-1" /> },
  ];

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 left-0 right-0 z-50 h-20 flex items-center justify-between px-12 border-b border-brand-accent/10 backdrop-blur-md transition-opacity duration-500 ${isAuthPage ? 'opacity-30 hover:opacity-100' : 'opacity-100'}`}
      id="main-nav"
    >
      <Link to="/" className="flex items-center gap-2 cursor-pointer group" id="brand-logo">
        <div className="w-8 h-8 bg-brand-accent flex items-center justify-center rounded-sm transition-transform group-hover:scale-105">
          <div className="w-4 h-4 bg-brand-black"></div>
        </div>
        <span className="text-xl font-black tracking-tighter uppercase font-display text-brand-accent">
          Global<span className="font-light opacity-50">Wealth</span>
        </span>
      </Link>

      <div className="hidden md:flex gap-12 text-[11px] uppercase tracking-[0.2em] font-semibold text-brand-accent/60" id="nav-links">
        {navLinks.map((link) => {
          const isActive = location.pathname === link.href;
          const isCrypto = link.id === 'crypto';

          return (
            <Link
              key={link.name}
              to={link.href}
              className={`relative flex items-center transition-all duration-300 group
                ${isActive ? 'text-brand-accent' : 'text-brand-accent/60'}
                ${isCrypto ? 'hover:text-[#F7931A] hover:drop-shadow-[0_0_8px_rgba(247,147,26,0.4)]' : 'hover:text-brand-accent'}
              `}
              id={`nav-link-${link.id}`}
            >
              {link.icon}
              {link.name}
              {isActive && (
                <motion.div 
                  layoutId="nav-underline"
                  className="absolute -bottom-1 left-0 right-0 h-0.5 bg-brand-accent"
                />
              )}
            </Link>
          );
        })}
      </div>

      <div className="flex items-center gap-6">
        <button 
          onClick={onSearchOpen}
          className="p-2 hover:bg-brand-accent/10 rounded-full transition-colors text-brand-accent"
          id="search-trigger"
        >
          <Search size={18} />
        </button>

        <button 
          onClick={(e) => toggleTheme(e)}
          className="p-2 hover:bg-brand-accent/10 rounded-full transition-colors text-brand-accent"
          id="theme-toggle"
        >
          {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        <Link 
          to="/auth"
          className="px-5 py-2 border border-brand-accent/20 text-[10px] uppercase tracking-widest font-bold hover:bg-brand-accent hover:text-brand-black transition-all bg-transparent text-brand-accent"
          id="navbar-action-btn"
        >
          Join Terminal
        </Link>
      </div>
    </motion.nav>
  );
}
