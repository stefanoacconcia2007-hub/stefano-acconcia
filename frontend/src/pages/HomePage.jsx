import { Link } from 'react-router-dom';
import { Star, Phone, MapPin, Clock, ChevronRight } from 'lucide-react';
import { restaurantInfo, featuredDishes, whyChooseUs, reviews } from '../data/restaurantData';

const HomePage = () => {
  // Get first 3 reviews for homepage preview
  const previewReviews = reviews.slice(0, 3);

  return (
    <main className="pb-20 md:pb-0" data-testid="homepage">
      {/* Hero Section */}
      <section 
        className="relative min-h-[90vh] md:min-h-screen flex items-center justify-center"
        data-testid="hero-section"
      >
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1698750397798-bd69f455cf9c?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1OTN8MHwxfHNlYXJjaHwxfHxncmlsbGVkJTIwc3RlYWslMjBtZWF0JTIwZmlyZSUyMHJ1c3RpY3xlbnwwfHx8fDE3NzUyNDQ3NTR8MA&ixlib=rb-4.1.0&q=85')`
          }}
        >
          <div className="absolute inset-0 bg-black/50"></div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
          <p className="text-xs uppercase tracking-[0.25em] text-[#E5A93D] mb-4 animate-fade-in-up">
            Braceria · Pizzeria · Arrosticini
          </p>
          <h1 className="font-['Cormorant_Garamond'] text-5xl sm:text-6xl lg:text-7xl font-semibold text-white mb-6 animate-fade-in-up animation-delay-100">
            L'Osteria di<br />Frate Tac
          </h1>
          
          {/* Rating */}
          <div className="flex items-center justify-center gap-2 mb-8 animate-fade-in-up animation-delay-200">
            <div className="flex">
              {[1, 2, 3, 4].map((i) => (
                <Star key={i} className="w-5 h-5 fill-[#E5A93D] text-[#E5A93D]" />
              ))}
              <Star className="w-5 h-5 fill-[#E5A93D]/30 text-[#E5A93D]" />
            </div>
            <span className="text-white/90 text-sm">
              {restaurantInfo.rating} ({(restaurantInfo.reviewCount / 1000).toFixed(1)}K recensioni)
            </span>
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up animation-delay-300">
            <a
              href={restaurantInfo.phoneLink}
              className="flex items-center gap-2 bg-[#C84B31] hover:bg-[#A63C26] text-white px-8 py-4 rounded-full text-base font-medium transition-all duration-200 hover:-translate-y-1 w-full sm:w-auto justify-center"
              data-testid="hero-call-button"
            >
              <Phone className="w-5 h-5" />
              Chiama Ora
            </a>
            <a
              href={restaurantInfo.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white px-8 py-4 rounded-full text-base font-medium transition-all duration-200 hover:-translate-y-1 border border-white/20 w-full sm:w-auto justify-center"
              data-testid="hero-directions-button"
            >
              <MapPin className="w-5 h-5" />
              Indicazioni
            </a>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce hidden md:block">
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center pt-2">
            <div className="w-1 h-2 bg-white/60 rounded-full"></div>
          </div>
        </div>
      </section>

      {/* Quick Info Bar */}
      <section className="bg-[#F4EFE6] border-b border-[#E8E1D5]" data-testid="quick-info-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#C84B31]/10 flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5 text-[#C84B31]" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.15em] text-[#5C574F] mb-1">Indirizzo</p>
                <p className="text-sm text-[#1C1A17] font-medium">{restaurantInfo.address}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#C84B31]/10 flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5 text-[#C84B31]" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.15em] text-[#5C574F] mb-1">Orari</p>
                <p className="text-sm text-[#1C1A17] font-medium">
                  <span className="text-[#4A5D23]">Aperto</span> · Chiude alle 00:00
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#C84B31]/10 flex items-center justify-center flex-shrink-0">
                <Phone className="w-5 h-5 text-[#C84B31]" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.15em] text-[#5C574F] mb-1">Telefono</p>
                <a 
                  href={restaurantInfo.phoneLink}
                  className="text-sm text-[#1C1A17] font-medium hover:text-[#C84B31] transition-colors"
                  data-testid="quick-info-phone"
                >
                  {restaurantInfo.phone}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 md:py-32 bg-[#FDFBF7]" data-testid="why-choose-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16">
            <p className="text-xs uppercase tracking-[0.2em] text-[#C84B31] font-semibold mb-4">
              Perché Sceglierci
            </p>
            <h2 className="font-['Cormorant_Garamond'] text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1C1A17]">
              La Tradizione Abruzzese
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {whyChooseUs.map((item, index) => (
              <div 
                key={index}
                className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-xl p-8 md:p-12 hover:-translate-y-1 transition-transform duration-300"
              >
                <div className="w-12 h-12 rounded-full bg-[#C84B31] flex items-center justify-center mb-6">
                  <span className="text-white font-['Cormorant_Garamond'] text-xl font-semibold">
                    {index + 1}
                  </span>
                </div>
                <h3 className="font-['Cormorant_Garamond'] text-2xl font-medium text-[#1C1A17] mb-3">
                  {item.title}
                </h3>
                <p className="text-[#5C574F] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Menu Preview */}
      <section className="py-20 md:py-32 bg-[#F4EFE6]" data-testid="menu-preview-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16">
            <p className="text-xs uppercase tracking-[0.2em] text-[#C84B31] font-semibold mb-4">
              Il Nostro Menù
            </p>
            <h2 className="font-['Cormorant_Garamond'] text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1C1A17]">
              I Piatti in Evidenza
            </h2>
          </div>

          {/* Bento Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {featuredDishes.map((dish, index) => (
              <div 
                key={index}
                className="group bg-[#FDFBF7] border border-[#E8E1D5] rounded-2xl overflow-hidden hover:-translate-y-1 transition-transform duration-300 shadow-[0_8px_30px_rgb(28,26,23,0.04)]"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                  />
                </div>
                <div className="p-6">
                  <h3 className="font-['Cormorant_Garamond'] text-xl font-medium text-[#1C1A17] mb-2">
                    {dish.name}
                  </h3>
                  <p className="text-sm text-[#5C574F] mb-3 line-clamp-2">
                    {dish.description}
                  </p>
                  <p className="text-[#C84B31] font-semibold">
                    {dish.price}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 bg-[#C84B31] hover:bg-[#A63C26] text-white px-8 py-4 rounded-full text-base font-medium transition-all duration-200 hover:-translate-y-1"
              data-testid="view-full-menu-button"
            >
              Visualizza Menù Completo
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Reviews Preview */}
      <section className="py-20 md:py-32 bg-[#FDFBF7]" data-testid="reviews-preview-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16">
            <p className="text-xs uppercase tracking-[0.2em] text-[#C84B31] font-semibold mb-4">
              Le Recensioni
            </p>
            <h2 className="font-['Cormorant_Garamond'] text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1C1A17] mb-4">
              Cosa Dicono di Noi
            </h2>
            <div className="flex items-center justify-center gap-2">
              <div className="flex">
                {[1, 2, 3, 4].map((i) => (
                  <Star key={i} className="w-6 h-6 fill-[#E5A93D] text-[#E5A93D]" />
                ))}
                <Star className="w-6 h-6 fill-[#E5A93D]/30 text-[#E5A93D]" />
              </div>
              <span className="text-[#5C574F]">
                {restaurantInfo.rating} su {(restaurantInfo.reviewCount / 1000).toFixed(1)}K recensioni
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {previewReviews.map((review) => (
              <div 
                key={review.id}
                className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-xl p-8 hover:-translate-y-1 transition-transform duration-300"
              >
                <div className="flex mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`w-4 h-4 ${i < review.rating ? 'fill-[#E5A93D] text-[#E5A93D]' : 'fill-[#E8E1D5] text-[#E8E1D5]'}`}
                    />
                  ))}
                </div>
                <p className="text-[#1C1A17] leading-relaxed mb-6 italic">
                  "{review.text}"
                </p>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[#1C1A17]">{review.author}</span>
                  <span className="text-sm text-[#5C574F]">{review.date}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/recensioni"
              className="inline-flex items-center gap-2 border-2 border-[#C84B31] text-[#C84B31] hover:bg-[#C84B31] hover:text-white px-8 py-4 rounded-full text-base font-medium transition-all duration-200"
              data-testid="view-all-reviews-button"
            >
              Leggi Tutte le Recensioni
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section 
        className="relative py-20 md:py-32"
        data-testid="final-cta-section"
      >
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1603486233859-c00303ec9792?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1ODF8MHwxfHNlYXJjaHwzfHxpdGFsaWFuJTIwcmVzdGF1cmFudCUyMGludGVyaW9yJTIwcnVzdGljJTIwd2FybXxlbnwwfHx8fDE3NzUyNDQ3NTR8MA&ixlib=rb-4.1.0&q=85')`
          }}
        >
          <div className="absolute inset-0 bg-[#1C1A17]/80"></div>
        </div>

        <div className="relative z-10 max-w-3xl mx-auto text-center px-6">
          <h2 className="font-['Cormorant_Garamond'] text-3xl sm:text-4xl lg:text-5xl font-medium text-white mb-6">
            Ti Aspettiamo
          </h2>
          <p className="text-white/80 text-lg mb-10 leading-relaxed">
            Vieni a scoprire i sapori autentici della tradizione abruzzese. 
            Chiama ora per prenotare il tuo tavolo.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={restaurantInfo.phoneLink}
              className="flex items-center gap-2 bg-[#C84B31] hover:bg-[#A63C26] text-white px-8 py-4 rounded-full text-base font-medium transition-all duration-200 hover:-translate-y-1 w-full sm:w-auto justify-center"
              data-testid="final-cta-call-button"
            >
              <Phone className="w-5 h-5" />
              Chiama Ora
            </a>
            <a
              href={restaurantInfo.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white px-8 py-4 rounded-full text-base font-medium transition-all duration-200 hover:-translate-y-1 border border-white/20 w-full sm:w-auto justify-center"
              data-testid="final-cta-directions-button"
            >
              <MapPin className="w-5 h-5" />
              Indicazioni
            </a>
          </div>
        </div>
      </section>
    </main>
  );
};

export default HomePage;
