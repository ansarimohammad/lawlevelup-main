'use client';

import { Toaster } from 'react-hot-toast';

export default function ToastProvider() {
  return (
    <Toaster
      position="top-center"
      reverseOrder={false}
      gutter={8}
      toastOptions={{
        duration: 5000,
        style: {
          background: '#fff',
          color: '#333',
        },
        success: {
          duration: 3000,
          style: {
            background: '#EFF6FF',
            border: '1px solid #BFDBFE',
            color: '#1E40AF',
          },
        },
        error: {
          duration: 5000,
          style: {
            background: '#FEF2F2',
            border: '1px solid #FECACA',
            color: '#B91C1C',
          },
        },
      }}
    />
  );
} 