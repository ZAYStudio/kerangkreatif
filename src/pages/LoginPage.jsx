import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shell, Lock, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';

const ADMIN_EMAIL = 'zaystudio03@gmail.com';

const LoginPage = () => {
  const navigate = useNavigate();
  const { signIn, user, signOut } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Auto-redirect if already logged in as admin
  useEffect(() => {
    if (user?.email === ADMIN_EMAIL) {
      navigate('/admin');
    }
  }, [user, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    const cleanEmail = email.trim();
    
    // 1. Attempt standard login
    let { error } = await signIn(cleanEmail, password);

    // 2. Fallback: If login fails but credentials match Admin, try to create the user (Auto-Setup)
    // This handles the case where the admin user doesn't exist in Supabase yet.
    if (error && cleanEmail === ADMIN_EMAIL && password === 'Admin1') {
      try {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password: password,
        });

        if (!signUpError && data?.session) {
          // Signup successful and session created (Auto Confirm ON)
          error = null;
          toast({
            title: "Akun Admin Dibuat",
            description: "Login berhasil!",
          });
        } else if (!signUpError && !data?.session) {
          // Signup successful but needs email confirmation
          toast({
            title: "Verifikasi Diperlukan",
            description: "Akun admin baru dibuat. Silakan cek email Anda untuk verifikasi.",
          });
          setLoading(false);
          return;
        }
      } catch (err) {
        console.error("Auto-signup failed:", err);
      }
    }

    if (!error) {
      // Check if the logged in user is actually the admin
      if (cleanEmail === ADMIN_EMAIL) {
        // Success! The useEffect will handle the redirect to /admin once 'user' state updates.
        toast({
          title: "Login Berhasil",
          description: "Mengalihkan ke panel admin...",
        });
      } else {
        // Logged in user is NOT admin
        await signOut();
        toast({
          variant: "destructive",
          title: "Akses Ditolak",
          description: "Email ini tidak memiliki akses admin.",
        });
      }
    } else {
      // Login failed completely
       toast({
          variant: "destructive",
          title: "Login Gagal",
          description: "Email atau password salah. Pastikan kredensial benar.",
        });
    }

    setLoading(false);
  };

  return (
    <>
      <Helmet>
        <title>Login Admin - Kerang Kreatif</title>
        <meta name="description" content="Halaman login untuk admin Kerang Kreatif" />
      </Helmet>

      <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-blue-600 via-cyan-500 to-blue-400">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md"
        >
          <div className="text-center mb-8">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="inline-block mb-4"
            >
              <Shell className="h-16 w-16 text-blue-600" />
            </motion.div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Login</h1>
            <p className="text-gray-600">Kerang Kreatif</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Admin
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition-colors text-gray-900 bg-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition-colors text-gray-900 bg-white"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white py-3 rounded-lg font-semibold text-lg"
            >
              {loading ? 'Memuat...' : 'Masuk'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <Button
              variant="ghost"
              onClick={() => navigate('/')}
              className="text-blue-600 hover:text-blue-700"
            >
              Kembali ke Beranda
            </Button>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default LoginPage;