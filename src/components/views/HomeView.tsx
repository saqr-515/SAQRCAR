import React from 'react';
import { HeroSection } from '../home/HeroSection';
import { QuickAssistance } from '../home/QuickAssistance';
import { CarsGrid } from '../home/CarsGrid';
import { ServicesSection } from '../home/ServicesSection';
import { OffersBanner } from '../home/OffersBanner';
import { Car, CarCategory } from '../../types/car';

interface HomeViewProps {
  onExploreClick: () => void;
  onOffersClick?: () => void;
  onOpenService: (action: any) => void;
  onSelectCar: (car: Car) => void;
  onBookCar: (car: Car) => void;
  externalSearchParams?: { brand: string; category: CarCategory; maxPrice: string; query: string } | null;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onExploreClick,
  onOffersClick,
  onOpenService,
  onSelectCar,
  onBookCar,
  externalSearchParams,
}) => {
  return (
    <>
      <HeroSection
        onExploreClick={onExploreClick}
        onOffersClick={onOffersClick}
      />
      <QuickAssistance
        onOpenService={onOpenService}
      />
      <CarsGrid
        onSelectCar={onSelectCar}
        onBookCar={onBookCar}
        externalSearchParams={externalSearchParams}
      />
      <ServicesSection
        onOpenService={onOpenService}
      />
      <OffersBanner onBookClick={onExploreClick} />
    </>
  );
};
