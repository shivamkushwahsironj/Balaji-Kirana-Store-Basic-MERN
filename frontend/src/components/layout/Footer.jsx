import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-kirana-green rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">K</span>
              </div>
              <span className="text-xl font-heading font-bold">Kirana Store</span>
            </Link>
            <p className="text-gray-400 max-w-md">
              Your trusted partner for fresh groceries and daily essentials. 
              We deliver quality products right to your doorstep with same-day delivery.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-gray-400">
              <li><Link to="/products" className="hover:text-white transition-colors">All Products</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">Daily Deals</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-semibold mb-4">Categories</h3>
            <ul className="space-y-2 text-gray-400">
              <li><Link to="/products?category=pulses" className="hover:text-white transition-colors">Pulses & Dal</Link></li>
              <li><Link to="/products?category=rice" className="hover:text-white transition-colors">Rice & Grains</Link></li>
              <li><Link to="/products?category=spices" className="hover:text-white transition-colors">Spices</Link></li>
              <li><Link to="/products?category=oil" className="hover:text-white transition-colors">Oils & Ghee</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; 2024 Kirana Store. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;