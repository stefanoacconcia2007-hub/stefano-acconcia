import { Star } from 'lucide-react';
import { restaurantInfo, reviews } from '../data/restaurantData';

const ReviewsPage = () => {
  // Calculate rating distribution (simulated)
  const ratingDistribution = {
    5: 68,
    4: 22,
    3: 6,
    2: 2,
    1: 2
  };

  return (
    <main className="pt-16 md:pt-20 pb-20 md:pb-0 min-h-screen bg-[#FDFBF7]" data-testid="reviews-page">
      {/* Page Header */}
      <section className="bg-[#F4EFE6] border-b border-[#E8E1D5] py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-12 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-[#C84B31] font-semibold mb-4">
            Le Nostre
          </p>
          <h1 className="font-['Cormorant_Garamond'] text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#1C1A17]">
            Recensioni
          </h1>
        </div>
      </section>

      {/* Rating Overview */}
      <section className="py-12 md:py-16 border-b border-[#E8E1D5]" data-testid="rating-overview">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            {/* Overall Rating */}
            <div className="text-center md:text-left">
              <div className="flex items-baseline justify-center md:justify-start gap-2 mb-4">
                <span className="font-['Cormorant_Garamond'] text-7xl md:text-8xl font-semibold text-[#1C1A17]">
                  {restaurantInfo.rating}
                </span>
                <span className="text-2xl text-[#5C574F]">/5</span>
              </div>
              <div className="flex justify-center md:justify-start mb-3">
                {[1, 2, 3, 4].map((i) => (
                  <Star key={i} className="w-7 h-7 fill-[#E5A93D] text-[#E5A93D]" />
                ))}
                <Star className="w-7 h-7 fill-[#E5A93D]/30 text-[#E5A93D]" />
              </div>
              <p className="text-[#5C574F]">
                Basato su <span className="font-semibold text-[#1C1A17]">{(restaurantInfo.reviewCount / 1000).toFixed(1)}K</span> recensioni
              </p>
            </div>

            {/* Rating Distribution */}
            <div className="space-y-3">
              {[5, 4, 3, 2, 1].map((rating) => (
                <div key={rating} className="flex items-center gap-3">
                  <span className="text-sm font-medium text-[#1C1A17] w-6">{rating}</span>
                  <Star className="w-4 h-4 fill-[#E5A93D] text-[#E5A93D]" />
                  <div className="flex-1 h-2 bg-[#E8E1D5] rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-[#E5A93D] rounded-full transition-all duration-500"
                      style={{ width: `${ratingDistribution[rating]}%` }}
                    />
                  </div>
                  <span className="text-sm text-[#5C574F] w-10 text-right">
                    {ratingDistribution[rating]}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Reviews Grid */}
      <section className="py-12 md:py-16" data-testid="reviews-grid">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {reviews.map((review, index) => (
              <div 
                key={review.id}
                className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-xl p-6 md:p-8 hover:-translate-y-1 transition-transform duration-300 animate-fade-in-up"
                style={{ animationDelay: `${index * 50}ms` }}
                data-testid={`review-card-${review.id}`}
              >
                {/* Stars */}
                <div className="flex mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`w-5 h-5 ${i < review.rating ? 'fill-[#E5A93D] text-[#E5A93D]' : 'fill-[#E8E1D5] text-[#E8E1D5]'}`}
                    />
                  ))}
                </div>

                {/* Review Text */}
                <blockquote className="text-[#1C1A17] leading-relaxed mb-6">
                  <span className="text-[#C84B31] text-2xl font-['Cormorant_Garamond']">"</span>
                  {review.text}
                  <span className="text-[#C84B31] text-2xl font-['Cormorant_Garamond']">"</span>
                </blockquote>

                {/* Author */}
                <div className="flex items-center justify-between pt-4 border-t border-[#E8E1D5]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#C84B31] flex items-center justify-center">
                      <span className="text-white font-medium text-sm">
                        {review.author.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <span className="font-medium text-[#1C1A17]">{review.author}</span>
                  </div>
                  <span className="text-sm text-[#5C574F]">{review.date}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Google Reviews CTA */}
          <div className="mt-16 text-center">
            <div className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-xl p-8 md:p-12 max-w-2xl mx-auto">
              <h3 className="font-['Cormorant_Garamond'] text-2xl md:text-3xl font-medium text-[#1C1A17] mb-4">
                Lascia una Recensione
              </h3>
              <p className="text-[#5C574F] mb-6">
                Hai mangiato da noi? Condividi la tua esperienza su Google!
              </p>
              <a
                href="https://www.google.com/search?q=osteria+frate+tac+pescara"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#C84B31] hover:bg-[#A63C26] text-white px-8 py-4 rounded-full text-base font-medium transition-all duration-200 hover:-translate-y-1"
                data-testid="write-review-button"
              >
                Scrivi una Recensione
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default ReviewsPage;
