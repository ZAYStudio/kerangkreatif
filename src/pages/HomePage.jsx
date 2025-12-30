import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Waves, Shell, Anchor } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Gagal memuat produk",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Kerang Kreatif - Kerajinan Cangkang Kerang Berkualitas</title>
        <meta name="description" content="Toko online kerajinan tangan dari cangkang kerang. Berbagai aksesoris dan dekorasi unik dengan tema laut." />
      </Helmet>

      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="relative overflow-hidden text-white py-32 bg-slate-900">
          {/* Video Background */}
          <div className="absolute inset-0 w-full h-full overflow-hidden z-0">
            <video 
              autoPlay 
              loop 
              muted 
              playsInline 
              className="absolute min-w-full min-h-full object-cover w-auto h-auto top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            >
              <source src="https://res.cloudinary.com/dzhophkok/video/upload/v1767105351/kerang1menit_nlvhzm.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
            
            {/* Lighter overlay for text readability, replacing the heavy gradient */}
            <div className="absolute inset-0 bg-black/30 z-10"></div>
          </div>

          <div className="absolute inset-0 opacity-20 pointer-events-none z-10">
            <Waves className="absolute top-10 left-10 h-32 w-32 animate-pulse text-white" />
            <Shell className="absolute bottom-10 right-10 h-40 w-40 animate-bounce text-white" />
            <Anchor className="absolute top-1/2 left-1/4 h-24 w-24 animate-spin text-white" style={{ animationDuration: '20s' }} />
          </div>

          <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.h1
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-5xl md:text-6xl font-bold mb-6 drop-shadow-lg"
            >
              Kerang Kreatif
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto drop-shadow-md"
            >
              Kerajinan Tangan Berkualitas dari Cangkang Kerang
            </motion.p>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="flex flex-wrap gap-4 justify-center"
            >
              <div className="bg-white/20 backdrop-blur-md border border-white/30 rounded-lg px-6 py-3 shadow-lg transition-transform hover:scale-105">
                <p className="font-semibold text-white">🌊 Desain Unik</p>
              </div>
              <div className="bg-white/20 backdrop-blur-md border border-white/30 rounded-lg px-6 py-3 shadow-lg transition-transform hover:scale-105">
                <p className="font-semibold text-white">🐚 100% Handmade</p>
              </div>
              <div className="bg-white/20 backdrop-blur-md border border-white/30 rounded-lg px-6 py-3 shadow-lg transition-transform hover:scale-105">
                <p className="font-semibold text-white">⚓ Berkualitas Tinggi</p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Products Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Katalog Produk</h2>
            <p className="text-gray-600 text-lg">Pilihan kerajinan terbaik untuk Anda</p>
          </motion.div>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600"></div>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <Shell className="h-20 w-20 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">Belum ada produk tersedia</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="bg-gradient-to-r from-blue-900 to-cyan-900 text-white py-12 mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Shell className="h-12 w-12 mx-auto mb-4" />
            <p className="text-xl font-semibold mb-2">Kerang Kreatif</p>
            <p className="text-blue-200 mb-6">Kerajinan Tangan Berkualitas dari Cangkang Kerang</p>
            <p className="text-sm text-blue-300">
              © 2025 Kerang Kreatif. All rights reserved.
            </p>
          </div>
        </footer>
      </div>
    </>
  );
};

export default HomePage;