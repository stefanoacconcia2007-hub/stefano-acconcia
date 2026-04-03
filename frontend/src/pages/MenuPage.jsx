import { useState, useRef, useEffect } from 'react';
import { menuData, menuCategories, coverCharge } from '../data/restaurantData';
import { ScrollArea } from '../components/ui/scroll-area';

const MenuPage = () => {
  const [activeCategory, setActiveCategory] = useState('antipasti');
  const categoryRefs = useRef({});
  const navRef = useRef(null);

  // Scroll to category when clicked
  const scrollToCategory = (categoryKey) => {
    setActiveCategory(categoryKey);
    const element = categoryRefs.current[categoryKey];
    if (element) {
      const headerOffset = 140; // Account for sticky header and nav
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  // Update active category on scroll
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 160;
      
      for (const category of menuCategories) {
        const element = categoryRefs.current[category.key];
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveCategory(category.key);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll active category into view in nav
  useEffect(() => {
    if (navRef.current) {
      const activeButton = navRef.current.querySelector(`[data-category="${activeCategory}"]`);
      if (activeButton) {
        activeButton.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }, [activeCategory]);

  return (
    <main className="pt-16 md:pt-20 pb-20 md:pb-0 min-h-screen bg-[#FDFBF7]" data-testid="menu-page">
      {/* Page Header */}
      <section className="bg-[#F4EFE6] border-b border-[#E8E1D5] py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-12 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-[#C84B31] font-semibold mb-4">
            Il Nostro
          </p>
          <h1 className="font-['Cormorant_Garamond'] text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#1C1A17]">
            Menù
          </h1>
          <p className="mt-4 text-[#5C574F]">
            Coperto: €{coverCharge}
          </p>
        </div>
      </section>

      {/* Sticky Category Navigation */}
      <div className="sticky top-16 md:top-20 z-40 bg-[#FDFBF7]/95 backdrop-blur-md border-b border-[#E8E1D5]">
        <div 
          ref={navRef}
          className="max-w-7xl mx-auto px-4 md:px-12 overflow-x-auto hide-scrollbar menu-categories-scroll"
        >
          <div className="flex gap-2 py-4 min-w-max">
            {menuCategories.map((category) => (
              <button
                key={category.key}
                data-category={category.key}
                onClick={() => scrollToCategory(category.key)}
                data-testid={`menu-category-${category.key}`}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  activeCategory === category.key
                    ? 'bg-[#C84B31] text-white'
                    : 'bg-[#F4EFE6] text-[#1C1A17] hover:bg-[#E8E1D5]'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Menu Content */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-40">
              <ScrollArea className="h-[calc(100vh-200px)]">
                <nav className="space-y-1 pr-4">
                  {menuCategories.map((category) => (
                    <button
                      key={category.key}
                      onClick={() => scrollToCategory(category.key)}
                      data-testid={`sidebar-category-${category.key}`}
                      className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                        activeCategory === category.key
                          ? 'bg-[#C84B31] text-white'
                          : 'text-[#1C1A17] hover:bg-[#F4EFE6]'
                      }`}
                    >
                      {category.name}
                    </button>
                  ))}
                </nav>
              </ScrollArea>
            </div>
          </aside>

          {/* Menu Items */}
          <div className="lg:col-span-3 space-y-12">
            {menuCategories.map((category) => {
              const categoryData = menuData[category.key];
              if (!categoryData) return null;

              return (
                <section
                  key={category.key}
                  ref={(el) => (categoryRefs.current[category.key] = el)}
                  data-testid={`menu-section-${category.key}`}
                >
                  <h2 className="font-['Cormorant_Garamond'] text-2xl sm:text-3xl font-medium text-[#1C1A17] mb-6 pb-4 border-b border-[#E8E1D5]">
                    {categoryData.name}
                  </h2>
                  <div className="space-y-4">
                    {categoryData.items.map((item, index) => (
                      <div
                        key={index}
                        className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-xl p-5 md:p-6 hover:shadow-[0_8px_30px_rgb(28,26,23,0.04)] transition-shadow duration-300"
                      >
                        <div className="flex justify-between items-start gap-4">
                          <div className="flex-1">
                            <h3 className="font-['Cormorant_Garamond'] text-lg md:text-xl font-medium text-[#1C1A17]">
                              {item.name}
                            </h3>
                            {item.description && (
                              <p className="mt-1 text-sm text-[#5C574F]">
                                {item.description}
                              </p>
                            )}
                          </div>
                          <span className="text-[#C84B31] font-semibold whitespace-nowrap text-lg">
                            €{item.price}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}

            {/* Allergen Note */}
            <div className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-xl p-6 mt-8">
              <p className="text-sm text-[#5C574F] text-center">
                Per informazioni sugli allergeni, si prega di chiedere al personale.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default MenuPage;
