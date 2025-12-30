import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Shell, Waves } from 'lucide-react';
// Navbar import removed to prevent double navbar
import { Button } from '@/components/ui/button';

const AboutPage = () => {
  return (
    <>
      <Helmet>
        <title>Tentang Kami - Kerang Kreatif</title>
        <meta name="description" content="Kerang Kreatif - Toko kerajinan tangan dari cangkang kerang berkualitas di Tangerang" />
      </Helmet>

      <div className="min-h-screen">
        {/* Navbar component removed from here as it is already in App.jsx */}

        <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-cyan-500 to-blue-400 text-white py-20">
          <div className="absolute inset-0 opacity-10">
            <Waves className="absolute top-10 right-10 h-40 w-40 animate-pulse" />
            <Shell className="absolute bottom-10 left-10 h-32 w-32 animate-bounce" />
          </div>

          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.h1
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-5xl font-bold mb-6"
            >
              Tentang Kerang Kreatif
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl"
            >
              Kerajinan Tangan Berkualitas dari Cangkang Kerang
            </motion.p>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl shadow-xl p-8 mb-8"
          >
            <h2 className="text-3xl font-bold text-gray-800 mb-6">Tentang Kami</h2>
            <p className="text-gray-600 text-lg leading-relaxed mb-4">
              Kerang Kreatif adalah toko yang menghadirkan kerajinan tangan unik dan berkualitas dari cangkang kerang. 
              Setiap produk kami dibuat dengan penuh perhatian terhadap detail dan kualitas, menghadirkan sentuhan alami 
              yang indah untuk rumah dan penampilan Anda.
            </p>
            <p className="text-gray-600 text-lg leading-relaxed">
              Kami berkomitmen untuk menghadirkan produk-produk handmade yang ramah lingkungan dan memiliki nilai seni 
              tinggi. Dari aksesoris hingga dekorasi rumah, setiap item dirancang dengan cinta dan dedikasi.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl shadow-xl p-8"
          >
            <h2 className="text-3xl font-bold text-gray-800 mb-6">Hubungi Kami</h2>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="bg-blue-100 rounded-full p-3">
                  <MapPin className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-1">Alamat</h3>
                  <p className="text-gray-600">
                    Jln HR Rasuna Said No. 71 Cipete, Pinang, Tangerang
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-green-100 rounded-full p-3">
                  <Phone className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-1">WhatsApp</h3>
                  <p className="text-gray-600">082155498976</p>
                  <Button
                    onClick={() => window.open('https://wa.me/6282155498976', '_blank')}
                    className="mt-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Hubungi via WhatsApp
                  </Button>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-blue-100 rounded-full p-3">
                  <Mail className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-1">Email</h3>
                  <p className="text-gray-600">zaystudio03@gmail.com</p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-8 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl shadow-xl p-8 text-white text-center"
          >
            <Shell className="h-16 w-16 mx-auto mb-4" />
            <h3 className="text-2xl font-bold mb-3">Kunjungi Toko Kami</h3>
            <p className="text-lg">
              Dapatkan produk kerajinan tangan berkualitas dengan harga terbaik!
            </p>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default AboutPage;