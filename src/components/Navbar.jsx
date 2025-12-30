import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Menu, X, Shell, User, ChevronDown, Coins } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useCurrency } from '@/contexts/CurrencyContext';

const ADMIN_EMAIL = 'zaystudio03@gmail.com';

const Navbar = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { currency, setCurrency, RATES } = useCurrency();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const currencyRef = useRef(null);

  useEffect(() => {
    const updateCartCount = () => {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      const count = cart.reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(count);
    };

    updateCartCount();
    window.addEventListener('cartUpdated', updateCartCount);
    
    // Click outside handler for currency dropdown
    const handleClickOutside = (event) => {
      if (currencyRef.current && !currencyRef.current.contains(event.target)) {
        setCurrencyOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    
    return () => {
      window.removeEventListener('cartUpdated', updateCartCount);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const isAdmin = user?.email === ADMIN_EMAIL;

  return (
    <nav className="bg-white/80 backdrop-blur-md shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              <Shell className="h-8 w-8 text-blue-600" />
            </motion.div>
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              Kerang Kreatif
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-gray-700 hover:text-blue-600 transition-colors">
              Beranda
            </Link>
            <Link to="/about" className="text-gray-700 hover:text-blue-600 transition-colors">
              Tentang
            </Link>
            
            {/* Currency Selector Desktop */}
            <div className="relative" ref={currencyRef}>
              <button 
                onClick={() => setCurrencyOpen(!currencyOpen)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors text-sm font-medium border border-blue-200"
              >
                <Coins className="h-4 w-4" />
                {currency}
                <ChevronDown className={`h-3 w-3 transition-transform ${currencyOpen ? 'rotate-180' : ''}`} />
              </button>
              
              <AnimatePresence>
                {currencyOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full mt-2 right-0 bg-white rounded-lg shadow-xl border border-gray-100 p-1 min-w-[120px] overflow-hidden"
                  >
                    {Object.keys(RATES).map((curr) => (
                      <button
                        key={curr}
                        onClick={() => {
                          setCurrency(curr);
                          setCurrencyOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-sm rounded-md transition-colors ${
                          currency === curr 
                            ? 'bg-blue-50 text-blue-700 font-semibold' 
                            : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {curr} ({RATES[curr].symbol})
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {isAdmin && (
              <Link to="/admin" className="text-gray-700 hover:text-blue-600 transition-colors flex items-center gap-1">
                <User className="h-5 w-5" /> 
              </Link>
            )}
            <Link to="/cart" className="relative">
              <Button variant="ghost" size="icon" className="relative text-gray-500 hover:text-gray-700">
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Button>
            </Link>
            
            {!user ? (
               <Link to="/login">
                <Button variant="ghost" size="icon" className="text-blue-600 hover:text-blue-800">
                  <User className="h-5 w-5" />
                </Button>
              </Link>
            ) : null}
          </div>

          <button
            className="md:hidden text-blue-600"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden pb-4 space-y-2"
          >
            <Link
              to="/"
              className="block px-4 py-2 text-gray-700 hover:bg-blue-50 rounded-lg"
              onClick={() => setMobileMenuOpen(false)}
            >
              Beranda
            </Link>
            <Link
              to="/about"
              className="block px-4 py-2 text-gray-700 hover:bg-blue-50 rounded-lg"
              onClick={() => setMobileMenuOpen(false)}
            >
              Tentang
            </Link>

            {/* Currency Selector Mobile */}
            <div className="px-4 py-2">
              <p className="text-sm font-medium text-gray-500 mb-2">Mata Uang</p>
              <div className="flex gap-2 flex-wrap">
                {Object.keys(RATES).map((curr) => (
                  <button
                    key={curr}
                    onClick={() => {
                      setCurrency(curr);
                      setMobileMenuOpen(false);
                    }}
                    className={`px-3 py-1.5 rounded-full text-sm border ${
                      currency === curr 
                        ? 'bg-blue-100 text-blue-700 border-blue-200 font-semibold' 
                        : 'bg-white text-gray-600 border-gray-200'
                    }`}
                  >
                    {curr}
                  </button>
                ))}
              </div>
            </div>

            <Link
              to="/cart"
              className="block px-4 py-2 text-gray-700 hover:bg-blue-50 rounded-lg"
              onClick={() => setMobileMenuOpen(false)}
            >
              Keranjang ({cartCount})
            </Link>
            
            {isAdmin && (
              <Link
                to="/admin"
                className="block px-4 py-2 text-gray-700 hover:bg-blue-50 rounded-lg"
                onClick={() => setMobileMenuOpen(false)}
              >
                <User className="inline-block mr-2" /> Admin Panel
              </Link>
            )}

            {!user && (
              <Link
                to="/login"
                className="block px-4 py-2 text-gray-700 hover:bg-blue-50 rounded-lg"
                onClick={() => setMobileMenuOpen(false)}
              >
                <User className="inline-block mr-2" /> Login Admin
              </Link>
            )}
          </motion.div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;