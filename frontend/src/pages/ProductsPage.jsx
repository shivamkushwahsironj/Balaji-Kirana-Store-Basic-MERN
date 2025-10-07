import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { productsAPI, testConnection } from '../utils/api';
import ProductCard from '../components/product/ProductCard';
import ProductFilters from '../components/product/ProductFilters';
import { Grid, List, Filter, X, Loader, RefreshCw, ServerOff } from 'lucide-react';

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [connectionError, setConnectionError] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    search: searchParams.get('search') || '',
    minPrice: '',
    maxPrice: '',
    inStock: false,
    sort: 'name'
  });

  // Test backend connection on component mount
  useEffect(() => {
    checkBackendConnection();
  }, []);

  useEffect(() => {
    if (!connectionError) {
      fetchProducts();
      fetchCategories();
    }
  }, [searchParams, connectionError]);

  const checkBackendConnection = async () => {
    const result = await testConnection();
    setConnectionError(!result.success);
    
    if (!result.success) {
      setError('Cannot connect to server. Please make sure the backend is running.');
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    if (connectionError) return;
    
    try {
      setLoading(true);
      setError('');
      
      console.log('🔄 Fetching products...');

      const params = {
        category: searchParams.get('category'),
        search: searchParams.get('search'),
        page: searchParams.get('page') || 1,
        limit: 20,
        sort: filters.sort
      };

      // Remove undefined parameters
      Object.keys(params).forEach(key => {
        if (params[key] === undefined || params[key] === '') {
          delete params[key];
        }
      });

      const response = await productsAPI.getProducts(params);
      console.log('✅ API Response:', response.data);

      // Check if products array exists in response
      if (response.data && response.data.products) {
        setProducts(response.data.products);
        console.log(`✅ Loaded ${response.data.products.length} products`);
      } else {
        console.warn('⚠️ No products array in response:', response.data);
        setProducts([]);
      }
      
    } catch (err) {
      console.error('❌ Failed to fetch products:', err);
      console.error('❌ Error response:', err.response?.data);
      
      if (err.code === 'ERR_NETWORK') {
        setConnectionError(true);
        setError('Cannot connect to server. Please make sure the backend is running on port 5000.');
      } else if (err.response?.status === 404) {
        setError('Products endpoint not found. Check if the API route is correct.');
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to load products. Please try again.');
      }
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      // For now, use static categories. In real app, get from API response
      const staticCategories = [
        { name: 'Rice', slug: 'rice', count: 2, icon: '🍚' },
        { name: 'Flour', slug: 'flour', count: 1, icon: '🌾' },
        { name: 'Pulses', slug: 'pulses', count: 2, icon: '🌱' },
        { name: 'Spices', slug: 'spices', count: 2, icon: '🌶️' },
        { name: 'Oils', slug: 'oils', count: 1, icon: '🫒' },
        { name: 'Snacks', slug: 'snacks', count: 1, icon: '🍿' },
        { name: 'Tea & Coffee', slug: 'tea-coffee', count: 1, icon: '☕' },
        { name: 'Bakery', slug: 'bakery', count: 1, icon: '🍞' }
      ];
      setCategories(staticCategories);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const updateFilters = (newFilters) => {
    setFilters(newFilters);
    const params = new URLSearchParams();
    
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value && value !== 'name') {
        params.set(key, value);
      }
    });
    
    setSearchParams(params);
  };

  const clearFilters = () => {
    const newFilters = {
      category: '',
      search: '',
      minPrice: '',
      maxPrice: '',
      inStock: false,
      sort: 'name'
    };
    setFilters(newFilters);
    setSearchParams({});
  };

  const activeFilterCount = Object.values(filters).filter(val => 
    val && val !== 'name' && val !== false
  ).length;

  // Connection error display
  if (connectionError) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <ServerOff className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Backend Server Unavailable</h3>
          <p className="text-gray-600 mb-4">
            Cannot connect to the backend server. Please make sure:
          </p>
          <div className="text-left max-w-md mx-auto mb-6 text-sm text-gray-600">
            <ul className="space-y-2">
              <li>• Backend server is running on port 5000</li>
              <li>• Run <code className="bg-gray-100 px-1 rounded">cd backend && npm run dev</code></li>
              <li>• Check that MongoDB is connected</li>
              <li>• Verify no other service is using port 5000</li>
            </ul>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={checkBackendConnection}
              className="btn-primary flex items-center justify-center"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry Connection
            </button>
            <Link to="/" className="btn-secondary text-center">
              Go to Homepage
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (error && !connectionError) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h3 className="text-xl font-semibold mb-2">Error Loading Products</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchProducts}
            className="btn-primary flex items-center justify-center mx-auto"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold text-gray-900 mb-2">
            {searchParams.get('category') 
              ? `${searchParams.get('category')} Products` 
              : searchParams.get('search')
                ? `Search Results for "${searchParams.get('search')}"`
                : 'All Kirana Products'
            }
          </h1>
          <p className="text-gray-600">
            {loading ? 'Loading...' : `${products.length} products found`}
          </p>
        </div>

        <div className="flex items-center space-x-4 mt-4 lg:mt-0">
          {/* View Mode Toggle */}
          <div className="flex border border-gray-300 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-3 ${viewMode === 'grid' ? 'bg-kirana-green text-white' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-3 ${viewMode === 'list' ? 'bg-kirana-green text-white' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {/* Filter Button */}
          <button
            onClick={() => setShowFilters(true)}
            className="flex items-center space-x-2 bg-white border border-gray-300 rounded-lg px-4 py-2 hover:bg-gray-50 transition-colors"
          >
            <Filter className="w-4 h-4" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="bg-kirana-green text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Quick Categories */}
      {!searchParams.get('category') && !searchParams.get('search') && (
        <div className="mb-8">
          <h3 className="font-semibold mb-4">Shop by Category</h3>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.slug}
                onClick={() => updateFilters({ ...filters, category: category.slug })}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors ${
                  filters.category === category.slug
                    ? 'bg-kirana-green text-white border-kirana-green'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-kirana-green'
                }`}
              >
                <span className="text-lg">{category.icon}</span>
                <span>{category.name}</span>
                <span className="text-xs opacity-75">({category.count})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters Sidebar - Mobile Overlay */}
        {showFilters && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowFilters(false)} />
            <div className="absolute right-0 top-0 h-full w-80 bg-white shadow-xl p-6 overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold">Filters</h3>
                <button 
                  onClick={() => setShowFilters(false)}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ProductFilters 
                filters={filters} 
                onFilterChange={updateFilters}
                onClear={clearFilters}
                categories={categories}
              />
            </div>
          </div>
        )}

        {/* Filters Sidebar - Desktop */}
        <div className="hidden lg:block w-64 flex-shrink-0">
          <ProductFilters 
            filters={filters} 
            onFilterChange={updateFilters}
            onClear={clearFilters}
            categories={categories}
          />
        </div>

        {/* Products Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader className="w-8 h-8 animate-spin text-kirana-green" />
              <span className="ml-2 text-gray-600">Loading products...</span>
            </div>
          ) : products.length > 0 ? (
            <>
              <div className={`grid gap-6 ${
                viewMode === 'grid' 
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
                  : 'grid-cols-1'
              }`}>
                {products.map((product) => (
                  <ProductCard 
                    key={product._id} 
                    product={product} 
                    viewMode={viewMode}
                  />
                ))}
              </div>
              
              {/* Load More Button (for pagination) */}
              {products.length >= 20 && (
                <div className="text-center mt-8">
                  <button className="btn-secondary">
                    Load More Products
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">🛒</div>
              <h3 className="text-xl font-semibold mb-2">No products found</h3>
              <p className="text-gray-600 mb-4">
                {searchParams.get('search') 
                  ? `No results found for "${searchParams.get('search')}"`
                  : 'Try adjusting your filters or search terms'
                }
              </p>
              <button
                onClick={clearFilters}
                className="btn-primary"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
