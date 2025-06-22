import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from "@clerk/clerk-react";
import axios from 'axios';
import Navbar from '../../components/admin/Navbar';
import { AppContext } from '../../context/AppContext';

const Dashboard = () => {
  const { user, isLoaded, isSignedIn } = useUser();
  const { getToken } = useContext(AppContext);
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalEducators: 0,
    totalStudents: 0
  });

  useEffect(() => {
    if (!isLoaded) return; // Wait for Clerk to load
    if (!isSignedIn) {
      navigate('/');
      return;
    }
    const checkAdminAccess = async () => {
      try {
        const token = await getToken();
        // const { data } = await axios.get('http://localhost:5000/api/admin/users', {
        const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/admin/users`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        // Calculate stats
        const users = data.users || [];
        setStats({
          totalUsers: users.length,
          totalEducators: users.filter(u => u.role === 'educator').length,
          totalStudents: users.filter(u => u.role === 'student').length
        });
      } catch (error) {
        // If not admin, redirect to home
        navigate('/');
      }
    };

    checkAdminAccess();
  }, [isLoaded, isSignedIn]);

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-2xl font-semibold text-gray-900 mb-6">Admin Dashboard</h1>
          
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {/* Total Users Card */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">Total Users</dt>
                <dd className="mt-1 text-3xl font-semibold text-gray-900">{stats.totalUsers}</dd>
              </div>
            </div>

            {/* Total Educators Card */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">Total Educators</dt>
                <dd className="mt-1 text-3xl font-semibold text-gray-900">{stats.totalEducators}</dd>
              </div>
            </div>

            {/* Total Students Card */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">Total Students</dt>
                <dd className="mt-1 text-3xl font-semibold text-gray-900">{stats.totalStudents}</dd>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
