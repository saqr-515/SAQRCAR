import React, { useState } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HeroSection } from './components/home/HeroSection';
import { QuickAssistance } from './components/home/QuickAssistance';
import { CarsGrid } from './components/home/CarsGrid';
import { ServicesSection } from './components/home/ServicesSection';
import { OffersBanner } from './components/home/OffersBanner';
import { CarDetailsModal } from './components/modals/CarDetailsModal';
import { BookingModal } from './components/modals/BookingModal';
import { ServiceModal } from './components/modals/ServiceModal';
import { AuthModal } from './components/modals/AuthModal';
import { AboutModal } from './components/modals/AboutModal';
import { TermsModal } from './components/modals/TermsModal';
import { PrivacyModal } from './components/modals/PrivacyModal';
import { Car, CarCategory } from './types/car';
import { useApp } from './context/AppContext';

export function App() {
  const { dir } = useApp();

  const [selectedCarForDetails, setSelectedCarForDetails] = useState<Car | null>(null);
  const [selectedCarForBooking, setSelectedCarForBooking] = useState<Car | null>(null);
  const [activeServiceAction, setActiveServiceAction] = useState<'test-drive' | 'quote' | 'showroom' | 'maintenance' | 'financing' | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Modals for About, Terms, Privacy
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);

  const [headerSearchQuery, setHeaderSearchQuery] = useState('');
  const [heroSearchParams, setHeroSearchParams] = useState<{
    brand: string;
    category: CarCategory;
    maxPrice: string;
    query: string;
  } | null>(null);

  const scrollToCarsSection = () => {
    const carsSection = document.getElementById('cars');
    if (carsSection) {
      carsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToOffersSection = () => {
    const offersSection = document.getElementById('offers');
    if (offersSection) {
      offersSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleHeaderSearchChange = (query: string) => {
    setHeaderSearchQuery(query);
    setHeroSearchParams((prev) => ({
      brand: prev?.brand || 'الكل',
      category: prev?.category || 'الكل',
      maxPrice: prev?.maxPrice || '',
      query: query
    }));
  };

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col font-sans transition-colors duration-200" dir={dir}>
      {/* Header Navbar */}
      <Navbar
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenService={(action) => setActiveServiceAction(action)}
        searchQuery={headerSearchQuery}
        onSearchChange={handleHeaderSearchChange}
      />

      {/* Main Home Sections */}
      <main className="flex-1">
        <HeroSection
          onExploreClick={scrollToCarsSection}
          onOffersClick={scrollToOffersSection}
        />

        <QuickAssistance
          onOpenService={(action) => setActiveServiceAction(action)}
        />

        <CarsGrid
          onSelectCar={(car) => setSelectedCarForDetails(car)}
          onBookCar={(car) => setSelectedCarForBooking(car)}
          externalSearchParams={heroSearchParams}
        />

        <ServicesSection
          onOpenService={(action) => setActiveServiceAction(action)}
        />

        <OffersBanner onBookClick={scrollToCarsSection} />
      </main>

      {/* Footer */}
      <Footer
        onNavigateAbout={() => setIsAboutOpen(true)}
        onNavigateTerms={() => setIsTermsOpen(true)}
        onNavigatePrivacy={() => setIsPrivacyOpen(true)}
      />

      {/* Modals */}
      <CarDetailsModal
        car={selectedCarForDetails}
        onClose={() => setSelectedCarForDetails(null)}
        onBook={(car) => setSelectedCarForBooking(car)}
      />

      <BookingModal
        car={selectedCarForBooking}
        onClose={() => setSelectedCarForBooking(null)}
        onSuccess={() => {
          setTimeout(() => {
            setSelectedCarForBooking(null);
          }, 2000);
        }}
      />

      <ServiceModal
        actionType={activeServiceAction}
        onClose={() => setActiveServiceAction(null)}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />

      <TermsModal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
      />

      <PrivacyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
      />
    </div>
  );
}

export default App;
