import React from 'react';
import { CarCategory } from '../../types/car';
import { useApp } from '../../context/AppContext';

interface CategoryFilterProps {
  selectedCategory: CarCategory;
  onSelectCategory: (category: CarCategory) => void;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({ selectedCategory, onSelectCategory }) => {
  const { t } = useApp();

  const categoriesList: { id: CarCategory; label: string }[] = [
    { id: 'الكل', label: t('catAll') },
    { id: 'السيدان', label: t('catSedan') },
    { id: 'السيارات متعددة الاستخدامات SUV', label: t('catSUV') },
    { id: 'الهجينة HEV', label: t('catHybrid') },
    { id: 'العائلية والفخمة', label: t('catLuxury') },
  ];

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
      {categoriesList.map((category) => {
        const isSelected = selectedCategory === category.id;
        return (
          <button
            key={category.id}
            onClick={() => onSelectCategory(category.id)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors border ${
              isSelected
                ? 'bg-accent text-white border-accent shadow-sm'
                : 'bg-surface text-text hover:bg-slate-900 hover:text-white dark:hover:bg-slate-800 dark:hover:text-white border-border'
            }`}
          >
            {category.label}
          </button>
        );
      })}
    </div>
  );
};
