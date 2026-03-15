import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShoppingCart, ShoppingBag, Search } from 'lucide-react';

const PublicInventory = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const { data } = await axios.get('http://localhost:5001/api/inventory');
        // Filter only accessories for public view
        setProducts(data.filter(item => item.category === 'Accessories'));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchItems();
  }, []);

  const filteredProducts = products.filter(p => 
    p.productName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="pt-24 pb-12 bg-gray-50 min-h-screen font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-secondary sm:text-5xl">
            Computer <span className="text-primary">Accessories</span>
          </h1>
          <p className="mt-4 text-xl text-gray-500">Premium quality accessories for your computing needs</p>
        </div>

        <div className="mb-10 max-w-md mx-auto relative">
          <Search className="absolute left-3 top-3 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Search mouse, keyboard, SSD..." 
            className="w-full pl-10 pr-4 py-3 rounded-full border-none shadow-md focus:ring-2 focus:ring-primary outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredProducts.map(product => (
              <div key={product._id} className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition duration-300 flex flex-col group">
                <div className="relative h-48 overflow-hidden bg-gray-100">
                  {product.image ? (
                    <img src={product.image} alt={product.productName} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                      <ShoppingBag size={48} />
                    </div>
                  )}
                  <div className="absolute top-4 right-4 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                    ₹{product.sellingPrice}
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="text-lg font-bold text-secondary mb-2">{product.productName}</h3>
                  <p className="text-gray-500 text-sm line-clamp-2 mb-4 flex-1">{product.description || 'Quality accessory from trusted brands.'}</p>
                  <div className="flex justify-between items-center mt-auto">
                    <span className={`text-xs font-bold ${product.quantity > 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {product.quantity > 0 ? 'IN STOCK' : 'OUT OF STOCK'}
                    </span>
                    <button className="bg-secondary text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-primary transition shadow-md flex items-center gap-2">
                       <ShoppingCart size={16} /> Buy Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PublicInventory;
