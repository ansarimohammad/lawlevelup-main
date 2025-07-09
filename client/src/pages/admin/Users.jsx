import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useUser } from "@clerk/clerk-react";
import Navbar from '../../components/admin/Navbar';
import { toast } from 'react-toastify';
import { AppContext } from '../../context/AppContext';

const Users = () => {
  const [users, setUsers] = useState([]);
  const { getToken } = useContext(AppContext);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const token = await getToken();
      // const { data } = await axios.get('http://localhost:5000/api/admin/users', {
      const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (data.success) {
        setUsers(data.users);
      }
      setLoading(false);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
      setLoading(false);
    }
  };

  const makeEducator = async (userId) => {
    try {
      const token = await getToken();
      // const { data } = await axios.post(`http://localhost:5000/api/admin/make-educator/${userId}`,
      const { data } = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/admin/make-educator/${userId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success('User role updated successfully');
        fetchUsers(); // Refresh user list
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-semibold text-gray-900">Users Management</h1>
          </div>
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {users.map((user) => (
                <li key={user._id}>
                  <div className="px-4 py-4 flex items-center sm:px-6">
                    <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between">
                      <div className="flex items-center">
                        <img className="h-12 w-12 rounded-full" src={user.imageUrl} alt="" />
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                          <div className="text-sm text-gray-500">Role: {user.role}</div>
                        </div>
                      </div>
                    </div>
                    <div>
                      {user.role === 'student' && (
                        <button
                          onClick={() => makeEducator(user._id)}
                          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none"
                        >
                          Make Educator
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Users;
