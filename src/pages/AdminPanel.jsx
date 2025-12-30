
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Save, X, Loader2, Image as ImageIcon, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

const AdminPanel = () => {
  const { toast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  
  // State for new category dialog
  const [isAddCategoryDialogOpen, setIsAddCategoryDialogOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isAddingCategory, setIsAddingCategory] = useState(false);

  // State for manage categories dialog
  const [isManageCategoriesDialogOpen, setIsManageCategoriesDialogOpen] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editingCategoryName, setEditingCategoryName] = useState('');
  const [isUpdatingCategory, setIsUpdatingCategory] = useState(false);
  const [isDeletingCategory, setIsDeletingCategory] = useState(false);


  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    image_url: '',
    category: '',
    stock: ''
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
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

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name', { ascending: true });

      if (error) {
        console.warn("Could not fetch categories, using defaults", error);
        setCategories([
          { id: '1', name: 'Hiasan' },
          { id: '2', name: 'Aksesoris' },
          { id: '3', name: 'Souvenir' }
        ]);
      } else {
        setCategories(data || []);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      toast({
        variant: "destructive",
        title: "Nama kategori kosong",
        description: "Mohon masukkan nama kategori baru.",
      });
      return;
    }

    setIsAddingCategory(true);
    try {
      const { data, error } = await supabase
        .from('categories')
        .insert([{ name: newCategoryName.trim() }])
        .select();

      if (error) {
        if (error.code === '23505') { // Unique violation
            throw new Error("Kategori ini sudah ada.");
        }
        throw error;
      }

      toast({
        variant: "success",
        title: "Kategori berhasil ditambahkan",
        description: `Kategori "${newCategoryName}" telah ditambahkan.`,
      });
      
      setCategories([...categories, data[0]].sort((a, b) => a.name.localeCompare(b.name)));
      setFormData({ ...formData, category: newCategoryName.trim() }); // Auto select new category
      setNewCategoryName('');
      setIsAddCategoryDialogOpen(false);
      
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Gagal menambah kategori",
        description: error.message,
      });
    } finally {
      setIsAddingCategory(false);
    }
  };

  const handleUpdateCategory = async (id) => {
    if (!editingCategoryName.trim()) {
      toast({
        variant: "destructive",
        title: "Nama kategori kosong",
        description: "Mohon masukkan nama kategori.",
      });
      return;
    }
    setIsUpdatingCategory(true);
    try {
      const { error } = await supabase
        .from('categories')
        .update({ name: editingCategoryName.trim() })
        .eq('id', id);

      if (error) throw error;

      toast({
        variant: "success",
        title: "Kategori berhasil diperbarui",
        description: `Kategori telah diubah menjadi "${editingCategoryName}".`,
      });
      fetchCategories(); // Refresh categories
      setEditingCategoryId(null);
      setEditingCategoryName('');
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Gagal memperbarui kategori",
        description: error.message,
      });
    } finally {
      setIsUpdatingCategory(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus kategori ini? Produk yang terkait mungkin kehilangan kategorinya.')) return;
    setIsDeletingCategory(true);
    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        variant: "success",
        title: "Kategori berhasil dihapus",
        description: "Kategori telah berhasil dihapus.",
      });
      fetchCategories(); // Refresh categories
      // If the deleted category was selected in the form, clear it
      if (formData.category === categories.find(cat => cat.id === id)?.name) {
        setFormData(prev => ({ ...prev, category: '' }));
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Gagal menghapus kategori",
        description: error.message,
      });
    } finally {
      setIsDeletingCategory(false);
    }
  };


  const handleImageUpload = async (e) => {
    try {
      const file = e.target.files[0];
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        toast({
          variant: "destructive",
          title: "Format file salah",
          description: "Mohon upload file gambar (JPG, PNG, dll).",
        });
        return;
      }

      setUploadingImage(true);

      // Generate nama file unik
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${fileName}`;

      // Upload ke Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('products')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Dapatkan URL publik
      const { data } = supabase.storage
        .from('products')
        .getPublicUrl(filePath);

      setFormData(prev => ({ ...prev, image_url: data.publicUrl }));
      
      toast({
        variant: "success",
        title: "Upload Berhasil",
        description: "Gambar produk telah berhasil diunggah.",
      });

    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        variant: "destructive",
        title: "Gagal upload gambar",
        description: error.message,
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!formData.image_url) {
        throw new Error("Mohon upload gambar produk terlebih dahulu");
      }

      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock)
      };

      if (editingProduct) {
        const { error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingProduct.id);

        if (error) throw error;
        toast({ variant: "success", title: "Produk berhasil diperbarui!" });
      } else {
        const { error } = await supabase
          .from('products')
          .insert([productData]);

        if (error) throw error;
        toast({ variant: "success", title: "Produk berhasil ditambahkan!" });
      }

      resetForm();
      fetchProducts();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Gagal menyimpan produk",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      image_url: product.image_url,
      category: product.category,
      stock: product.stock.toString()
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus produk ini?')) return;

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast({ variant: "success", title: "Produk berhasil dihapus!" });
      fetchProducts();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Gagal menghapus produk",
        description: error.message,
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      image_url: '',
      category: '',
      stock: ''
    });
    setEditingProduct(null);
    setShowForm(false);
    setUploadingImage(false);
  };

  return (
    <>
      <Helmet>
        <title>Admin Panel - Kerang Kreatif</title>
        <meta name="description" content="Panel admin untuk mengelola produk Kerang Kreatif" />
      </Helmet>

      <div className="min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">Kelola Produk</h1>
            <Button
              onClick={() => setShowForm(!showForm)}
              className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Tambah Produk
            </Button>
          </div>

          {showForm && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-lg p-6 mb-8"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  {editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
                </h2>
                <Button variant="ghost" size="icon" onClick={resetForm}>
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left Column - Input Data */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nama Produk
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900"
                        required
                      />
                    </div>

                    {/* Kategori Dropdown & Add New */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Kategori
                      </label>
                      <div className="flex items-center gap-2">
                        <select
                          value={formData.category}
                          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                          className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900 bg-white"
                          required
                        >
                          <option value="" disabled>Pilih Kategori</option>
                          {categories.map((cat) => (
                            <option key={cat.id} value={cat.name}>{cat.name}</option>
                          ))}
                        </select>
                        
                        <Dialog open={isAddCategoryDialogOpen} onOpenChange={setIsAddCategoryDialogOpen}>
                          <DialogTrigger asChild>
                            <Button type="button" variant="default" size="icon" title="Tambah Kategori Baru" className="bg-black text-white hover:bg-gray-800">
                              <Plus className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="bg-white text-black">
                            <DialogHeader>
                              <DialogTitle>Tambah Kategori Baru</DialogTitle>
                            </DialogHeader>
                            <div className="py-4">
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Nama Kategori
                              </label>
                              <input
                                type="text"
                                value={newCategoryName}
                                onChange={(e) => setNewCategoryName(e.target.value)}
                                placeholder="Contoh: Lampu Hias"
                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                              />
                            </div>
                            <DialogFooter>
                              <Button variant="outline" onClick={() => setIsAddCategoryDialogOpen(false)}>Batal</Button>
                              <Button 
                                onClick={handleAddCategory} 
                                disabled={isAddingCategory || !newCategoryName.trim()}
                                className="bg-blue-600 text-white"
                              >
                                {isAddingCategory ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                                Simpan
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>

                        <Dialog open={isManageCategoriesDialogOpen} onOpenChange={setIsManageCategoriesDialogOpen}>
                          <DialogTrigger asChild>
                            <Button type="button" variant="default" size="icon" title="Kelola Kategori" className="bg-black text-white hover:bg-gray-800">
                              <Settings className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-md bg-white text-black"> {/* Added bg-white text-black here */}
                            <DialogHeader>
                              <DialogTitle>Kelola Kategori</DialogTitle>
                            </DialogHeader>
                            <div className="py-4 space-y-3 max-h-72 overflow-y-auto pr-2">
                              {categories.length === 0 ? (
                                <p className="text-gray-500 text-sm">Tidak ada kategori yang tersedia.</p>
                              ) : (
                                categories.map((cat) => (
                                  <div key={cat.id} className="flex items-center justify-between gap-2 p-2 border border-gray-200 rounded-lg">
                                    {editingCategoryId === cat.id ? (
                                      <input
                                        type="text"
                                        value={editingCategoryName}
                                        onChange={(e) => setEditingCategoryName(e.target.value)}
                                        className="flex-grow px-3 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-black" // Ensure input text is black
                                      />
                                    ) : (
                                      <span className="flex-grow font-medium text-gray-800">{cat.name}</span>
                                    )}
                                    <div className="flex gap-1">
                                      {editingCategoryId === cat.id ? (
                                        <>
                                          <Button
                                            size="icon"
                                            variant="ghost"
                                            onClick={() => handleUpdateCategory(cat.id)}
                                            disabled={isUpdatingCategory || !editingCategoryName.trim()}
                                            title="Simpan Perubahan"
                                          >
                                            {isUpdatingCategory ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                          </Button>
                                          <Button
                                            size="icon"
                                            variant="ghost"
                                            onClick={() => { setEditingCategoryId(null); setEditingCategoryName(''); }}
                                            title="Batal Edit"
                                          >
                                            <X className="h-4 w-4" />
                                          </Button>
                                        </>
                                      ) : (
                                        <Button
                                          size="icon"
                                          variant="ghost"
                                          onClick={() => { setEditingCategoryId(cat.id); setEditingCategoryName(cat.name); }}
                                          title="Edit Kategori"
                                        >
                                          <Edit className="h-4 w-4" />
                                        </Button>
                                      )}
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        onClick={() => handleDeleteCategory(cat.id)}
                                        disabled={isDeletingCategory}
                                        title="Hapus Kategori"
                                        className="text-red-500 hover:bg-red-50"
                                      >
                                        {isDeletingCategory ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                                      </Button>
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                            <DialogFooter>
                              <Button variant="outline" onClick={() => setIsManageCategoriesDialogOpen(false)}>Tutup</Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Harga (Rp)
                        </label>
                        <input
                          type="number"
                          value={formData.price}
                          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                          className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Stok
                        </label>
                        <input
                          type="number"
                          value={formData.stock}
                          onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                          className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Image Upload */}
                  <div className="space-y-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Gambar Produk
                    </label>
                    
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center min-h-[200px] bg-gray-50 relative overflow-hidden group">
                      {formData.image_url ? (
                        <>
                          <img 
                            src={formData.image_url} 
                            alt="Preview" 
                            className="w-full h-full object-contain absolute inset-0 z-0 p-2"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10 pointer-events-none">
                            <p className="text-white font-medium">Klik untuk ganti gambar</p>
                          </div>
                        </>
                      ) : (
                        <div className="text-center p-4">
                          <ImageIcon className="h-10 w-10 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-500">Klik untuk upload gambar</p>
                          <p className="text-xs text-gray-400 mt-1">PNG, JPG, JPEG</p>
                        </div>
                      )}
                      
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={uploadingImage}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20 disabled:cursor-not-allowed"
                      />
                      
                      {uploadingImage && (
                        <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-30">
                          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                        </div>
                      )}
                    </div>
                    {formData.image_url && (
                        <p className="text-xs text-gray-500 text-center truncate">
                          URL: {formData.image_url}
                        </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Deskripsi
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900"
                    rows="3"
                    required
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <Button
                    type="submit"
                    disabled={loading || uploadingImage}
                    className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 w-full sm:w-auto"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    {editingProduct ? 'Update Produk' : 'Simpan Produk'}
                  </Button>
                  <Button type="button" variant="outline" onClick={resetForm} className="w-full sm:w-auto">
                    Batal
                  </Button>
                </div>
              </form>
            </motion.div>
          )}

          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left">Gambar</th>
                    <th className="px-6 py-4 text-left">Nama</th>
                    <th className="px-6 py-4 text-left">Kategori</th>
                    <th className="px-6 py-4 text-left">Harga</th>
                    <th className="px-6 py-4 text-left">Stok</th>
                    <th className="px-6 py-4 text-left">Aksi</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-blue-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="h-16 w-16 object-cover rounded-lg border border-gray-200"
                        />
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-900">{product.name}</td>
                      <td className="px-6 py-4 text-gray-700">{product.category}</td>
                      <td className="px-6 py-4 text-gray-700">Rp {product.price.toLocaleString('id-ID')}</td>
                      <td className="px-6 py-4 text-gray-700">{product.stock}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(product)}
                            className="text-gray-500 hover:text-blue-600"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(product.id)}
                            className="text-gray-500 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {products.length === 0 && !loading && (
                    <tr>
                      <td colSpan="6" className="px-6 py-10 text-center text-gray-500">
                        Belum ada produk. Silakan tambahkan produk baru.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminPanel;
