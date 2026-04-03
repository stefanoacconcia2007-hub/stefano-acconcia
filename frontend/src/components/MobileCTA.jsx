import { Phone, MapPin } from 'lucide-react';
import { restaurantInfo } from '../data/restaurantData';

const MobileCTA = () => {
  return (
    <div 
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-[#1C1A17] border-t border-[#FDFBF7]/10 safe-area-pb"
      data-testid="mobile-cta"
    >
      <div className="flex">
        <a
          href={restaurantInfo.phoneLink}
          className="flex-1 flex items-center justify-center gap-2 py-4 bg-[#C84B31] text-white font-medium text-sm hover:bg-[#A63C26] transition-colors"
          data-testid="mobile-cta-call"
        >
          <Phone className="w-5 h-5" />
          Chiama
        </a>
        <a
          href={restaurantInfo.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 flex items-center justify-center gap-2 py-4 bg-[#1C1A17] text-white font-medium text-sm hover:bg-[#2a2824] transition-colors"
          data-testid="mobile-cta-directions"
        >
          <MapPin className="w-5 h-5" />
          Indicazioni
        </a>
      </div>
    </div>
  );
};

export default MobileCTA;
