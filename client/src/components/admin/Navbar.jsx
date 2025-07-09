import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom'; // ✅ import useNavigate
import { useUser } from "@clerk/clerk-react";
import { assets } from '../../assets/assets';

const Navbar = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate(); // ✅ define navigate
  const { user } = useUser();

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex gap-5 items-center">
              <img 
                onClick={() => navigate('/')} 
                src={assets.LLU_logo} 
                alt="Logo" 
                className="w-28 lg:w-40 cursor-pointer" 
              />

              <Link to="/admin" className="text-xl font-bold text-gray-800">
                Admin Dashboard
              </Link>
            </div>
            <div className="absolute bottom-16 sm:bottom-0 sm:relative sm:ml-6 sm:flex sm:space-x-8">
              <Link
                to="/admin"
                className={pathname === '/admin'
                  ? 'border-blue-500 text-gray-900 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium'}
              >
                Dashboard
              </Link>
              <Link
                to="/admin/users"
                className={pathname === '/admin/users'
                  ? 'border-blue-500 text-gray-900 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium'}
              >
                Users
              </Link>            
            </div>
          </div>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <img
                className="h-8 w-8 rounded-full"
                src={user?.imageUrl}
                alt={user?.fullName}
              />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
