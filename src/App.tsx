import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import WhyUs from './components/WhyUs';
import SpecialtiesSection from './components/SpecialtiesSection';
import StorySection from './components/StorySection';
import MenuSection from './components/MenuSection';
import GallerySection from './components/GallerySection';
import MapContactSection from './components/MapContactSection';
import CartDrawer from './components/CartDrawer';
import DishDetailModal from './components/DishDetailModal';
import MenuChatWidget from './components/MenuChatWidget';
import FloatingActionsFAB from './components/FloatingActionsFAB';
import AtmosphereVideo from './components/AtmosphereVideo';
import ReservationSection from './components/ReservationSection';
import ReviewsSection from './components/ReviewsSection';
import { MenuItem, CartItem } from './types';
import { ArrowUp, Instagram, Facebook, Globe, Star, MapPin, Phone } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from './context/LanguageContext';

const LIGHT_SUB_THEMES = [
  {
    name: 'Siam Linen',
    brandDark: '#FAF8F4',
    brandBeige: '#1C1914',
    brandBlue: '#0E3B68',
    brandGreen: '#14532D',
    brandRed: '#A30F0F',
    brandGold: '#AC7A1E',
  },
  {
    name: 'Royal Sapphire',
    brandDark: '#F0F5FA',
    brandBeige: '#061329',
    brandBlue: '#1D4ED8',
    brandGreen: '#0369A1',
    brandRed: '#BE1233',
    brandGold: '#B45309',
  },
  {
    name: 'Jade Mist',
    brandDark: '#EFF6F0',
    brandBeige: '#08170D',
    brandBlue: '#059669',
    brandGreen: '#15803D',
    brandRed: '#BE123C',
    brandGold: '#C2410C',
  },
  {
    name: 'Lotus Orchard',
    brandDark: '#FAF4F6',
    brandBeige: '#24061A',
    brandBlue: '#1E3A8A',
    brandGreen: '#059669',
    brandRed: '#BE185D',
    brandGold: '#A16207',
  }
];

export default function App() {
  const { t, language } = useLanguage();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'menu' | 'reservation' | 'history' | 'contact'>('home');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('restaurant-theme');
    return (saved as 'light' | 'dark') || 'light';
  });
  const [lightSubThemeIdx, setLightSubThemeIdx] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);

  // Synchronize CSS custom properties dynamically on the html node for auto color shifting
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      // Remove variables back to deep dark mode equivalents loaded via index.css
      root.style.removeProperty('--brand-blue');
      root.style.removeProperty('--brand-green');
      root.style.removeProperty('--brand-red');
      root.style.removeProperty('--brand-gold');
      root.style.removeProperty('--brand-beige');
      root.style.removeProperty('--brand-dark');
      root.style.removeProperty('--brand-charcoal');
      root.style.removeProperty('--scroller-track');
    } else {
      root.classList.remove('dark');
      // Inject selected light theme properties
      const current = LIGHT_SUB_THEMES[lightSubThemeIdx];
      root.style.setProperty('--brand-dark', current.brandDark);
      root.style.setProperty('--brand-beige', current.brandBeige);
      root.style.setProperty('--brand-blue', current.brandBlue);
      root.style.setProperty('--brand-green', current.brandGreen);
      root.style.setProperty('--brand-red', current.brandRed);
      root.style.setProperty('--brand-gold', current.brandGold);
      root.style.setProperty('--brand-charcoal', '#FFFFFF');
      root.style.setProperty('--scroller-track', current.brandDark);
    }
    localStorage.setItem('restaurant-theme', theme);
  }, [theme, lightSubThemeIdx]);

  // Interval timer to gently shift light sub-theme automatically every 6.5 seconds
  useEffect(() => {
    if (theme !== 'light') return;
    const interval = setInterval(() => {
      setLightSubThemeIdx((prev) => (prev + 1) % LIGHT_SUB_THEMES.length);
    }, 6500);
    return () => clearInterval(interval);
  }, [theme]);

  // Track scroll progress and Scroll-To-Top threshold
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);

      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        setScrollProgress((window.scrollY / totalHeight) * 100);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Jump to top quickly on tab navigation
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeTab]);

  const handleScrollToElement = (id: string) => {
    // Map custom element targets from click-actions inside sections directly to page tabs
    if (id === 'hero' || id === 'home') {
      setActiveTab('home');
    } else if (id === 'specialties' || id === 'why-us') {
      setActiveTab('home');
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else if (id === 'menu') {
      setActiveTab('menu');
    } else if (id === 'reservation') {
      setActiveTab('reservation');
    } else if (id === 'history' || id === 'gallery') {
      setActiveTab('history');
      if (id === 'gallery') {
        setTimeout(() => {
          const el = document.getElementById('gallery');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      }
    } else if (id === 'contact' || id === 'reviews') {
      setActiveTab('contact');
    }
  };

  const handleAddToCart = (item: MenuItem, selectedOption?: string) => {
    setCartItems((prevItems) => {
      const existingIdx = prevItems.findIndex(
        (i) => i.menuItem.id === item.id && i.selectedOption === selectedOption
      );

      if (existingIdx !== -1) {
        const updated = [...prevItems];
        updated[existingIdx].quantity += 1;
        return updated;
      } else {
        return [
          ...prevItems,
          {
            id: `${item.id}-${selectedOption || 'default'}`,
            menuItem: item,
            quantity: 1,
            selectedOption,
          },
        ];
      }
    });

    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (id: string, amount: number) => {
    setCartItems((prevItems) =>
      prevItems
        .map((item) => {
          if (item.id === id) {
            return { ...item, quantity: item.quantity + amount };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateNotes = (id: string, notes: string) => {
    setCartItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, notes } : item))
    );
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const totalCartItemsCount = cartItems.reduce((acc, curr) => acc + curr.quantity, 0);

  // Map tabs back to their matching navbar items
  const activeSectionMapping = {
    home: 'hero',
    menu: 'menu',
    reservation: 'reservation',
    history: 'history',
    contact: 'contact',
  };

  return (
    <div className="relative min-h-screen bg-brand-dark flex flex-col justify-between selection:bg-brand-gold selection:text-brand-dark transition-colors duration-300">
      
      {/* 0. DYNAMIC READING PROGRESS BAR */}
      <div 
        className="fixed top-0 left-0 h-[3px] bg-gradient-to-r from-brand-blue via-brand-green to-brand-red z-[120] transition-all duration-75 shadow-[0_1px_8px_rgba(59,130,246,0.6)]"
        style={{ width: `${scrollProgress}%` }}
      />

      {/* 1. HEADER BAR with integrated Theme switch and Tab highlight */}
      <Header
        onOpenCart={() => setIsCartOpen(true)}
        cartCount={totalCartItemsCount}
        onScrollToElement={handleScrollToElement}
        activeSection={activeSectionMapping[activeTab]}
        theme={theme}
        onToggleTheme={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
        lightSubThemeName={LIGHT_SUB_THEMES[lightSubThemeIdx]?.name}
      />

      {/* 2. MAIN IMMERSIVE SPATIAL VIEW TABS */}
      <main className="flex-1 w-full relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 0.985 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            className="w-full h-full"
          >
            {activeTab === 'home' && (
              <>
                <Hero onScrollToElement={handleScrollToElement} />
                <WhyUs />
                <SpecialtiesSection onAddToCart={handleAddToCart} onViewDish={setSelectedDish} />
                
                {/* Simplified and elegant CTA inline reservation teaser for home screen */}
                <section className="py-24 bg-brand-charcoal/25 border-t border-brand-gold/10 text-center px-4 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-85 h-85 bg-brand-gold/5 blur-[95px] rounded-full pointer-events-none" />
                  <div className="max-w-xl mx-auto relative z-10">
                    <span className="text-[10px] uppercase font-mono tracking-[0.25em] text-brand-gold">
                      {language === 'fr' ? '– L\'Assise d\'Exception' : '– Fine Seating'}
                    </span>
                    <h3 className="font-serif text-3xl font-bold text-brand-beige mt-2 mb-3 tracking-tight">
                      {language === 'fr' ? "Réservez Votre Table Royale" : "Secure Your Royal Table"}
                    </h3>
                    <p className="text-xs sm:text-sm text-brand-beige/65 mb-8 leading-relaxed font-sans">
                      {language === 'fr' 
                        ? "Vivez un moment suspendu d'authentique hospitalité thaïlandaise au cœur de Bangkok. Les aînés de notre maison ont mis tout leur cœur pour vous recevoir."
                        : "Experience a timeless moment of authentic Thai hospitality in the historic center of Bangkok. Our culinary family awaits you."}
                    </p>
                    <button 
                      onClick={() => handleScrollToElement('reservation')}
                      className="px-8 py-3.5 bg-brand-gold hover:bg-yellow-500 text-brand-dark rounded-full font-bold text-xs uppercase tracking-widest shadow-lg shadow-brand-gold/15 transition-all cursor-pointer hover:scale-105"
                    >
                      {language === 'fr' ? "Réserver dès maintenant" : "Book Table Online"}
                    </button>
                  </div>
                </section>
              </>
            )}

            {activeTab === 'menu' && (
              <MenuSection onAddToCart={handleAddToCart} onViewDish={setSelectedDish} />
            )}

            {activeTab === 'reservation' && (
              <ReservationSection />
            )}

            {activeTab === 'history' && (
              <>
                <StorySection />
                <AtmosphereVideo />
                <GallerySection />
              </>
            )}

            {activeTab === 'contact' && (
              <>
                <MapContactSection />
                <div className="max-w-7xl mx-auto px-4 pb-20">
                  <div className="w-12 h-0.5 bg-brand-gold mx-auto my-12" />
                  {/* Integrated guest feedback widget inside contact & reviews portal */}
                  <div className="bg-brand-charcoal/30 border border-brand-gold/15 rounded-2xl p-6 sm:p-10 shadow-xl max-w-4xl mx-auto">
                    <ReviewsSection />
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 3. PREMIUM DEEP FOOTER */}
      <footer className="bg-brand-dark/95 border-t border-brand-gold/15 py-16 text-brand-beige transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 font-sans text-xs">
            
            {/* Identity Column */}
            <div className="space-y-4">
              <span className="font-serif text-xl font-bold tracking-widest text-brand-gold italic">
                THE FAMILY
              </span>
              <p className="text-brand-beige/60 leading-relaxed mt-3">
                {language === 'fr' 
                  ? "L’authenticité et la noblesse des saveurs thaïes traditionnelles, préparées avec dévotion au cœur du quartier historique de Bangkok."
                  : "The true authenticity of traditional noble Thai flavors, prepared with devotion in the heart of Bangkok\'s historical sanctuary."}
              </p>
              <div className="flex gap-3 pt-2">
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-brand-gold/5 border border-brand-gold/20 text-brand-gold hover:bg-brand-gold hover:text-brand-dark rounded-full transition-colors cursor-pointer">
                  <Instagram size={14} />
                </a>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-brand-gold/5 border border-brand-gold/20 text-brand-gold hover:bg-brand-gold hover:text-brand-dark rounded-full transition-colors cursor-pointer">
                  <Facebook size={14} />
                </a>
                <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-brand-gold/5 border border-brand-gold/20 text-brand-gold hover:bg-brand-gold hover:text-brand-dark rounded-full transition-colors cursor-pointer">
                  <Globe size={14} />
                </a>
              </div>
            </div>

            {/* Address Details Column */}
            <div className="space-y-4">
              <h4 className="font-serif font-bold text-sm tracking-wider uppercase text-brand-gold">
                {language === 'fr' ? 'Nous Trouver' : 'Find Us'}
              </h4>
              <div className="space-y-3 block text-brand-beige/70">
                <p className="flex items-start gap-2 leading-relaxed">
                  <MapPin size={15} className="text-brand-gold shrink-0 mt-0.5" />
                  <span>1/6 Prachathipatai Road, Phra Nakhon, Bangkok, {language === 'fr' ? 'Thaïlande' : 'Thailand'}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone size={15} className="text-brand-gold" />
                  <a href="tel:+66958960395" className="hover:underline text-brand-gold font-mono font-bold">+66 95 896 0395</a>
                </p>
              </div>
            </div>

            {/* Shortcut Links Column */}
            <div className="space-y-4">
              <h4 className="font-serif font-bold text-sm tracking-wider uppercase text-brand-gold">
                {language === 'fr' ? 'Accès Rapides' : 'Quick Navigation'}
              </h4>
              <ul className="space-y-2.5 font-mono uppercase tracking-wider text-[11px] text-brand-beige/60">
                <li><button onClick={() => handleScrollToElement('hero')} className="hover:text-brand-gold transition-colors cursor-pointer">{language === 'fr' ? 'Accueil' : 'Home'}</button></li>
                <li><button onClick={() => handleScrollToElement('menu')} className="hover:text-brand-gold transition-colors cursor-pointer">{language === 'fr' ? 'Le Menu Complet' : 'Catalog Menu'}</button></li>
                <li><button onClick={() => handleScrollToElement('reservation')} className="hover:text-brand-gold transition-colors font-bold text-brand-gold cursor-pointer">{language === 'fr' ? 'Réserver une table' : 'Book a Table'}</button></li>
                <li><button onClick={() => handleScrollToElement('gallery')} className="hover:text-brand-gold transition-colors cursor-pointer">{language === 'fr' ? 'Galerie' : 'Gallery'}</button></li>
              </ul>
            </div>

            {/* Excellence Rating Column */}
            <div className="space-y-4">
              <h4 className="font-serif font-bold text-sm tracking-wider uppercase text-brand-gold">
                {language === 'fr' ? 'Excellence Certifiée' : 'Certified Excellence'}
              </h4>
              <div className="bg-brand-charcoal/80 border border-brand-gold/15 p-4 rounded-xl flex items-center gap-3">
                <Star size={24} className="fill-brand-gold text-brand-gold shrink-0" />
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-brand-beige">
                    <span className="text-sm">4.8 / 5.0</span>
                    <span className="text-[10px] text-brand-beige/40 font-normal">Trip Rating</span>
                  </div>
                  <p className="text-[9px] text-brand-beige/45 uppercase mt-0.5 tracking-wider font-mono">
                    {language === 'fr' ? 'Recommandé par des centaines de gourmets' : 'Endorsed by hundreds of genuine searchers'}
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* Copy statements */}
          <div className="border-t border-brand-gold/15 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center text-[10px] font-mono text-brand-beige/40 uppercase tracking-widest">
            <p>© {new Date().getFullYear()} THE FAMILY BANGKOK. {language === 'fr' ? 'Tous droits réservés.' : 'All rights reserved.'}</p>
            <div className="flex gap-4">
              <a href="#" className="hover:text-brand-gold">{language === 'fr' ? 'Mentions Légales' : 'Privacy & Terms'}</a>
              <span>•</span>
              <a href="#" className="hover:text-brand-gold">{language === 'fr' ? 'CGV de Commande' : 'Delivery Conditions'}</a>
            </div>
          </div>
        </div>
      </footer>

      {/* 4. ONLINE ORDERING CART SLIDEOUT DRAWER */}
      <AnimatePresence>
        {isCartOpen && (
          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cartItems={cartItems}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onUpdateNotes={handleUpdateNotes}
            onClearCart={handleClearCart}
          />
        )}
      </AnimatePresence>

      {/* 5. FLOATING COMPANIONS AND QUICK ACTIONS (FAB & LIVE HELPR) */}
      <FloatingActionsFAB />
      <MenuChatWidget />

      {/* 6. IMMERSIVE DISH PAGE / MODAL OVERLAY */}
      <AnimatePresence>
        {selectedDish && (
          <DishDetailModal
            isOpen={!!selectedDish}
            onClose={() => setSelectedDish(null)}
            dish={selectedDish}
            onAddToCart={handleAddToCart}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
