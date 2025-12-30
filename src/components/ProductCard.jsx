
import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useCurrency } from '@/contexts/CurrencyContext';

const ProductCard = ({ product }) => {
  const { toast } = useToast();
  const { formatPrice } = useCurrency();

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));

    toast({
      variant: "success",
      title: "Ditambahkan ke keranjang!",
      description: `${product.name} berhasil ditambahkan`,
    });
  };

  return (
    <motion.div
      whileHover={{ y: -8 }}
      className="bg-white rounded-2xl shadow-lg overflow-hidden border-2 border-blue-100 hover:border-blue-300 transition-all duration-300"
    >
      <div className="relative h-64 overflow-hidden bg-gradient-to-br from-blue-50 to-cyan-50">
        <img
          src={product.image_url}
          alt={product.name}
          className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute top-3 right-3 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
          {product.category}
        </div>
      </div>

      <div className="p-6 space-y-4">
        <h3 className="text-xl font-bold text-gray-800">{product.name}</h3>
        <p className="text-gray-600 text-sm line-clamp-2">{product.description}</p>
        
        <div className="flex items-center justify-between pt-2">
          <div>
            <p className="text-2xl font-bold text-blue-600">
              {formatPrice(product.price)}
            </p>
            <p className="text-xs text-gray-500">Stok: {product.stock}</p>
          </div>
          
          <Button
            onClick={addToCart}
            disabled={product.stock === 0}
            className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white rounded-full px-6"
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            Tambah
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
