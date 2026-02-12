import { useState, useMemo } from 'react';
import { Product, FilterState, BrandCount } from '../types/product';
import { luxuryBrands } from '../data/products';

const initialFilters: FilterState = {
  priceRange: [0, 100000],
  selectedBrands: []
};

const ITEMS_PER_PAGE = 12;

export function useProductFilters(products: Product[]) {
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [currentPage, setCurrentPage] = useState(1);

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      // Price filter
      if (product.price < filters.priceRange[0] || product.price > filters.priceRange[1]) {
        return false;
      }

      // Brand filter
      if (filters.selectedBrands.length > 0 && !filters.selectedBrands.includes(product.brand)) {
        return false;
      }

      return true;
    });
  }, [products, filters]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const brandCounts = useMemo((): BrandCount[] => {
    return luxuryBrands.map(brand => {
      const count = products.filter(product => {
        // Count products that match current price filter but ignore brand filter
        const matchesPrice = product.price >= filters.priceRange[0] && 
                            product.price <= filters.priceRange[1];
        return matchesPrice && product.brand === brand;
      }).length;

      return { brand, count };
    });
  }, [products, filters.priceRange]);

  const resetFilters = () => {
    setFilters(initialFilters);
    setCurrentPage(1);
  };

  const handleFiltersChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    setCurrentPage(1); // Reset to first page when filters change
  };

  return {
    filters,
    setFilters: handleFiltersChange,
    filteredProducts: paginatedProducts,
    totalFilteredCount: filteredProducts.length,
    brandCounts,
    resetFilters,
    currentPage,
    totalPages,
    setCurrentPage
  };
}