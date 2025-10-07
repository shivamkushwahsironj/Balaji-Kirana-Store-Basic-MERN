import React from 'react';
import { X } from 'lucide-react';

const ProductFilters = ({ filters, onFilterChange, onClear, categories = [] }) => {
  const sortOptions = [
    { value: 'name', label: 'Name A-Z' },
    { value: 'name_desc', label: 'Name Z-A' },
    { value: 'price', label: 'Price Low to High' },
    { value: 'price_desc', label: 'Price High to Low' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'newest', label: 'Newest First' },
  ];

  const handleFilterChange = (key, value) => {
    onFilterChange({
      ...filters,
      [key]: value
    });
  };

  const activeFilterCount = Object.values(filters).filter(val => 
    val && val !== 'name' && val !== false
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-lg">Filters</h3>
        {activeFilterCount > 0 && (
          <button
            onClick={onClear}
            className="text-sm text-kirana-green hover:text-green-700 flex items-center"
          >
            <X className="w-3 h-3 mr-1" />
            Clear all
          </button>
        )}
      </div>

      {/* Categories */}
      {categories.length > 0 && (
        <div>
          <h4 className="font-medium mb-3">Categories</h4>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {categories.map(category => (
              <label key={category.slug} className="flex items-center justify-between py-1">
                <div className="flex items-center">
                  <input
                    type="radio"
                    name="category"
                    value={category.slug}
                    checked={filters.category === category.slug}
                    onChange={(e) => handleFilterChange('category', e.target.value)}
                    className="text-kirana-green focus:ring-kirana-green"
                  />
                  <span className="ml-2 text-sm flex items-center">
                    <span className="mr-2">{category.icon}</span>
                    {category.name}
                  </span>
                </div>
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  {category.count}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Sort By */}
      <div>
        <h4 className="font-medium mb-3">Sort By</h4>
        <select
          value={filters.sort}
          onChange={(e) => handleFilterChange('sort', e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-kirana-green focus:border-transparent text-sm"
        >
          {sortOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div>
        <h4 className="font-medium mb-3">Price Range</h4>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs text-gray-500 block mb-1">Min Price</label>
            <input
              type="number"
              placeholder="₹0"
              value={filters.minPrice}
              onChange={(e) => handleFilterChange('minPrice', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-kirana-green focus:border-transparent"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Max Price</label>
            <input
              type="number"
              placeholder="₹5000"
              value={filters.maxPrice}
              onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-kirana-green focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Availability */}
      <div>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={filters.inStock}
            onChange={(e) => handleFilterChange('inStock', e.target.checked)}
            className="text-kirana-green focus:ring-kirana-green"
          />
          <span className="ml-2 text-sm">In Stock Only</span>
        </label>
      </div>
    </div>
  );
};

export default ProductFilters;