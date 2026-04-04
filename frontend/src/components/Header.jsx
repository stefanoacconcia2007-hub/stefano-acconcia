import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone } from 'lucide-react';
import { restaurantInfo } from '../data/restaurantData';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/menu', label: 'Menù' },
    { path: '/prenota', label: 'Prenota' },
    { path: '/recensioni', label: 'Recensioni' },
    { path: '/contatti', label: 'Contatti' }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <header 
        className="fixed top-0 left-0 right-0 z-50 bg-[#FDFBF7]/80 backdrop-blur-xl border-b border-[#E8E1D5]"
        data-testid="header"
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link 
              to="/" 
              className="flex flex-col"
              data-testid="header-logo"
            >
              <span className="font-['Cormorant_Garamond'] text-xl md:text-2xl font-semibold text-[#1C1A17]">
                Frate Tac
              </span>
              <span className="text-[10px] md:text-xs uppercase tracking-[0.15em] text-[#5C574F] -mt-1">
                Braceria · Pizzeria
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-8" data-testid="desktop-nav">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  data-testid={`nav-link-${link.label.toLowerCase()}`}
                  className={`text-sm font-medium transition-colors duration-200 ${
                    isActive(link.path)
                      ? 'text-[#C84B31]'
                      : 'text-[#1C1A17] hover:text-[#C84B31]'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Desktop CTA */}
            <a
              href={restaurantInfo.phoneLink}
              className="hidden md:flex items-center gap-2 bg-[#C84B31] hover:bg-[#A63C26] text-white px-5 py-2.5 rounded-full text-sm font-medium transition-colors duration-200"
              data-testid="header-call-button"
            >
              <Phone className="w-4 h-4" />
              Chiama
            </a>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-[#1C1A17]"
              data-testid="mobile-menu-button"
              aria-label={isMenuOpen ? 'Chiudi menu' : 'Apri menu'}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div 
          className="fixed inset-0 z-40 md:hidden bg-[#FDFBF7]"
          data-testid="mobile-menu-overlay"
        >
          <div className="pt-24 px-6 pb-8 flex flex-col h-full">
            <nav className="flex flex-col gap-2">
              {navLinks.map((link, index) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMenuOpen(false)}
                  data-testid={`mobile-nav-link-${link.label.toLowerCase()}`}
                  className={`text-3xl font-['Cormorant_Garamond'] font-medium py-3 border-b border-[#E8E1D5] transition-colors duration-200 animate-fade-in-up ${
                    isActive(link.path)
                      ? 'text-[#C84B31]'
                      : 'text-[#1C1A17]'
                  }`}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="mt-auto space-y-4 animate-fade-in-up animation-delay-400">
              <a
                href={restaurantInfo.phoneLink}
                className="flex items-center justify-center gap-2 bg-[#C84B31] hover:bg-[#A63C26] text-white px-6 py-4 rounded-full text-lg font-medium transition-colors duration-200 w-full"
                data-testid="mobile-menu-call-button"
              >
                <Phone className="w-5 h-5" />
                Chiama Ora
              </a>
              <p className="text-center text-sm text-[#5C574F]">
                {restaurantInfo.phone}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
