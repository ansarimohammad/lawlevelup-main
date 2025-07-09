import React, { useEffect, useState, useContext } from 'react';
import { useUser } from "@clerk/clerk-react";
import axios from 'axios';
import { toast } from 'react-toastify';
import { AppContext } from '../context/AppContext';

const RoleChecker = () => {
  const { user } = useUser();
  const { getToken } = useContext(AppContext);
  const [roleInfo, setRoleInfo] = useState(null);

  useEffect(() => {
    const checkRole = async () => {
      try {
        const token = await getToken();
        const { data } = await axios.get('http://localhost:5000/api/check/role', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setRoleInfo(data);
        console.log('Role Info:', data);
      } catch (error) {
        toast.error(error.response?.data?.message || error.message);
      }
    };

    if (user) {
      checkRole();
    }
  }, [user]);

  if (!roleInfo) return <div>Loading role information...</div>;

  return (
    <div className="fixed bottom-4 right-4 bg-white p-4 rounded-lg shadow-lg">
      <h3 className="text-lg font-semibold">Role Information</h3>
      <p>Database Role: {roleInfo.role}</p>
      <p>Clerk Role: {user?.publicMetadata?.role || 'none'}</p>
      <p>User ID: {roleInfo.userId}</p>
    </div>
  );
};

export default RoleChecker;
