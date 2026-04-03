import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Instagram, Facebook } from 'lucide-react';
import { restaurantInfo } from '../data/restaurantData';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#1C1A17] text-[#FDFBF7]" data-testid="footer">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 md:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <h3 className="font-['Cormorant_Garamond'] text-2xl md:text-3xl font-semibold mb-2">
              Frate Tac
            </h3>
            <p className="text-xs uppercase tracking-[0.15em] text-[#FDFBF7]/60 mb-4">
              Braceria · Pizzeria · Arrosticini
            </p>
            <p className="text-sm text-[#FDFBF7]/80 leading-relaxed">
              Cucina italiana autentica nel cuore di Pescara. 
              Tradizione e qualità dal 2010.
            </p>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-semibold mb-6 text-[#E5A93D]">
              Contatti
            </h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#C84B31] flex-shrink-0 mt-0.5" />
                <span className="text-sm text-[#FDFBF7]/80">
                  {restaurantInfo.address}
                </span>
              </li>
              <li>
                <a 
                  href={restaurantInfo.phoneLink}
                  className="flex items-center gap-3 text-sm text-[#FDFBF7]/80 hover:text-[#C84B31] transition-colors"
                  data-testid="footer-phone"
                >
                  <Phone className="w-5 h-5 text-[#C84B31] flex-shrink-0" />
                  {restaurantInfo.phone}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#C84B31] flex-shrink-0 mt-0.5" />
                <div className="text-sm text-[#FDFBF7]/80">
                  <p>Mar-Dom: {restaurantInfo.hours.default}</p>
                  <p>Lunedì: {restaurantInfo.hours.monday}</p>
                </div>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-semibold mb-6 text-[#E5A93D]">
              Link Rapidi
            </h4>
            <ul className="space-y-3">
              <li>
                <Link 
                  to="/" 
                  className="text-sm text-[#FDFBF7]/80 hover:text-[#C84B31] transition-colors"
                  data-testid="footer-link-home"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link 
                  to="/menu" 
                  className="text-sm text-[#FDFBF7]/80 hover:text-[#C84B31] transition-colors"
                  data-testid="footer-link-menu"
                >
                  Menù
                </Link>
              </li>
              <li>
                <Link 
                  to="/recensioni" 
                  className="text-sm text-[#FDFBF7]/80 hover:text-[#C84B31] transition-colors"
                  data-testid="footer-link-recensioni"
                >
                  Recensioni
                </Link>
              </li>
              <li>
                <Link 
                  to="/contatti" 
                  className="text-sm text-[#FDFBF7]/80 hover:text-[#C84B31] transition-colors"
                  data-testid="footer-link-contatti"
                >
                  Contatti
                </Link>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-semibold mb-6 text-[#E5A93D]">
              Seguici
            </h4>
            <div className="flex gap-4">
              <a
                href={restaurantInfo.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-[#FDFBF7]/10 flex items-center justify-center hover:bg-[#C84B31] transition-colors duration-200"
                data-testid="footer-instagram"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href={restaurantInfo.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-[#FDFBF7]/10 flex items-center justify-center hover:bg-[#C84B31] transition-colors duration-200"
                data-testid="footer-facebook"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 pt-8 border-t border-[#FDFBF7]/10">
          <p className="text-center text-xs text-[#FDFBF7]/50">
            © {currentYear} L'Osteria di Frate Tac. Tutti i diritti riservati.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
