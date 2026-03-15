import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Laptop, Wrench, Package, AlertCircle, IndianRupee, LogOut } from 'lucide-react';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const user = JSON.parse(localStorage.getItem('raasi_auth'));

  const logout = () => {
    localStorage.removeItem('raasi_auth');
    window.location.href = '/login';
  };

  return (
    <nav className="bg-white shadow-md border-b-[3px] border-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <Laptop className="h-8 w-8 text-primary" />
              <span className="font-bold text-xl text-secondary tracking-tight">Raasi Computers</span>
            </Link>
          </div>
          
          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6 shrink-0">
            <Link to="/" className="text-gray-700 hover:text-primary transition-colors font-medium text-sm">Home</Link>
            <Link to="/services" className="text-gray-700 hover:text-primary transition-colors font-medium text-sm">Services</Link>
            <Link to="/inventory" className="text-gray-700 hover:text-primary transition-colors font-medium text-sm">Accessories</Link>
            <Link to="/track" className="text-gray-700 hover:text-primary transition-colors font-medium text-sm">Track Service</Link>
            <Link to="/contact" className="text-gray-700 hover:text-primary transition-colors font-medium text-sm">Contact</Link>
            
            <div className="h-6 w-px bg-gray-200 mx-2"></div>

            {user?.role === 'Admin' && (
              <Link to="/admin" className="bg-secondary text-white px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-wider hover:bg-black transition shadow-lg">Admin Portal</Link>
            )}
            {user?.role === 'Technician' && (
              <Link to="/tech/dashboard" className="bg-primary text-white px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-wider hover:bg-primary-dark transition shadow-lg">Tech Portal</Link>
            )}
            
            {!user ? null : (
                <button 
                  onClick={logout}
                  className="flex items-center gap-1 text-red-500 font-bold text-xs uppercase tracking-wider hover:text-red-700 transition"
                >
                  <LogOut size={14} /> Logout
                </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-700 hover:text-primary focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {isOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white animate-in slide-in-from-top duration-300">
          <div className="px-4 pt-4 pb-6 space-y-2">
            <Link to="/" onClick={() => setIsOpen(false)} className="block px-3 py-3 text-base font-bold text-gray-700 hover:bg-gray-50 hover:text-primary rounded-xl">Home</Link>
            <Link to="/services" onClick={() => setIsOpen(false)} className="block px-3 py-3 text-base font-bold text-gray-700 hover:bg-gray-50 hover:text-primary rounded-xl">Services</Link>
            <Link to="/inventory" onClick={() => setIsOpen(false)} className="block px-3 py-3 text-base font-bold text-gray-700 hover:bg-gray-50 hover:text-primary rounded-xl">Accessories</Link>
            <Link to="/track" onClick={() => setIsOpen(false)} className="block px-3 py-3 text-base font-bold text-gray-700 hover:bg-gray-50 hover:text-primary rounded-xl">Track Service</Link>
            <Link to="/contact" onClick={() => setIsOpen(false)} className="block px-3 py-3 text-base font-bold text-gray-700 hover:bg-gray-50 hover:text-primary rounded-xl">Contact</Link>
            <div className="pt-4 mt-4 border-t border-gray-100">
              {user?.role === 'Admin' && <Link to="/admin" onClick={() => setIsOpen(false)} className="block w-full text-center bg-secondary text-white py-3 rounded-xl font-black">ADMIN PORTAL</Link>}
              {user?.role === 'Technician' && <Link to="/tech/dashboard" onClick={() => setIsOpen(false)} className="block w-full text-center bg-primary text-white py-3 rounded-xl font-black">TECH PORTAL</Link>}
              {!user ? null : (
                <button onClick={logout} className="block w-full text-center text-red-500 py-3 rounded-xl font-black mt-2">LOGOUT</button>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
