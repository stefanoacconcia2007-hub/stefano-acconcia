import { MapPin, Phone, Clock, Navigation } from 'lucide-react';
import { restaurantInfo } from '../data/restaurantData';

const ContactPage = () => {
  return (
    <main className="pt-16 md:pt-20 pb-20 md:pb-0 min-h-screen bg-[#FDFBF7]" data-testid="contact-page">
      {/* Page Header */}
      <section className="bg-[#F4EFE6] border-b border-[#E8E1D5] py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-12 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-[#C84B31] font-semibold mb-4">
            Dove Siamo
          </p>
          <h1 className="font-['Cormorant_Garamond'] text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#1C1A17]">
            Contatti
          </h1>
        </div>
      </section>

      {/* Contact Content */}
      <section className="py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            <div>
              <h2 className="font-['Cormorant_Garamond'] text-2xl md:text-3xl font-medium text-[#1C1A17] mb-8">
                Informazioni
              </h2>

              <div className="space-y-6">
                {/* Address */}
                <div className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-xl p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-[#C84B31]/10 flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-5 h-5 text-[#C84B31]" />
                    </div>
                    <div>
                      <h3 className="font-medium text-[#1C1A17] mb-1">Indirizzo</h3>
                      <p className="text-[#5C574F]">{restaurantInfo.address}</p>
                    </div>
                  </div>
                </div>

                {/* Phone */}
                <div className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-xl p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-[#C84B31]/10 flex items-center justify-center flex-shrink-0">
                      <Phone className="w-5 h-5 text-[#C84B31]" />
                    </div>
                    <div>
                      <h3 className="font-medium text-[#1C1A17] mb-1">Telefono</h3>
                      <a 
                        href={restaurantInfo.phoneLink}
                        className="text-[#C84B31] hover:text-[#A63C26] transition-colors font-medium text-lg"
                        data-testid="contact-phone-link"
                      >
                        {restaurantInfo.phone}
                      </a>
                    </div>
                  </div>
                </div>

                {/* Hours */}
                <div className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-xl p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-[#C84B31]/10 flex items-center justify-center flex-shrink-0">
                      <Clock className="w-5 h-5 text-[#C84B31]" />
                    </div>
                    <div>
                      <h3 className="font-medium text-[#1C1A17] mb-2">Orari di Apertura</h3>
                      <div className="space-y-2 text-[#5C574F]">
                        <div className="flex justify-between gap-8">
                          <span>Martedì - Domenica</span>
                          <span className="font-medium text-[#1C1A17]">{restaurantInfo.hours.default}</span>
                        </div>
                        <div className="flex justify-between gap-8">
                          <span>Lunedì</span>
                          <span className="font-medium text-[#1C1A17]">{restaurantInfo.hours.monday}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* CTAs */}
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <a
                  href={restaurantInfo.phoneLink}
                  className="flex items-center justify-center gap-2 bg-[#C84B31] hover:bg-[#A63C26] text-white px-8 py-4 rounded-full text-base font-medium transition-all duration-200 hover:-translate-y-1"
                  data-testid="contact-call-button"
                >
                  <Phone className="w-5 h-5" />
                  Chiama Ora
                </a>
                <a
                  href={restaurantInfo.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 border-2 border-[#C84B31] text-[#C84B31] hover:bg-[#C84B31] hover:text-white px-8 py-4 rounded-full text-base font-medium transition-all duration-200"
                  data-testid="contact-directions-button"
                >
                  <Navigation className="w-5 h-5" />
                  Indicazioni
                </a>
              </div>
            </div>

            {/* Map */}
            <div>
              <h2 className="font-['Cormorant_Garamond'] text-2xl md:text-3xl font-medium text-[#1C1A17] mb-8">
                Mappa
              </h2>
              <div className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-2xl overflow-hidden h-[400px] lg:h-[500px]">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2915.8037894823386!2d14.197159776567045!3d42.44931087118098!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1331a7c7c7c7c7c7%3A0x1234567890abcdef!2sStr.%20Vecchia%20della%20Madonna%2C%2014%2C%2065125%20Pescara%20PE%2C%20Italia!5e0!3m2!1sit!2sit!4v1234567890123!5m2!1sit!2sit"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Mappa L'Osteria di Frate Tac"
                  data-testid="google-map"
                />
              </div>
              <p className="mt-4 text-sm text-[#5C574F] text-center">
                Clicca sulla mappa per aprire Google Maps
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-12 md:py-16 bg-[#F4EFE6] border-t border-[#E8E1D5]">
        <div className="max-w-3xl mx-auto px-6 md:px-12 text-center">
          <h2 className="font-['Cormorant_Garamond'] text-2xl md:text-3xl font-medium text-[#1C1A17] mb-4">
            Non Vediamo L'Ora di Accoglierti
          </h2>
          <p className="text-[#5C574F] mb-8">
            Vieni a trovarci per un'esperienza culinaria autentica. 
            Il nostro team ti aspetta!
          </p>
          <div className="flex items-center justify-center gap-6">
            <a
              href={restaurantInfo.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#5C574F] hover:text-[#C84B31] transition-colors"
              data-testid="contact-instagram"
              aria-label="Instagram"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </a>
            <a
              href={restaurantInfo.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#5C574F] hover:text-[#C84B31] transition-colors"
              data-testid="contact-facebook"
              aria-label="Facebook"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
};

export default ContactPage;
