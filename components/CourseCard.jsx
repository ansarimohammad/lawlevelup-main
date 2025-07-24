'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';

export default function CourseCard({ course }) {
  const currency = "₹";
  
  const coursePrice = Number(course.coursePrice) || 0;
  const discount = Number(course.discount) || 0;
  const discountedPrice = coursePrice - (coursePrice * discount / 100);
  const hasDiscount = discount > 0;
  
  const categoryLabels = {
    'law': 'Law',
    'constitution': 'Constitutional Law',
    'criminal': 'Criminal Law',
    'civil': 'Civil Law',
    'corporate': 'Corporate Law',
    'intellectual': 'Intellectual Property',
    'international': 'International Law',
    'environmental': 'Environmental Law',
    'tax': 'Tax Law',
    'other': 'Other'
  };
  
  const calculateRating = (course) => {
    const ratings = course.courseRatings || [];
    if (ratings.length === 0) return 0;
    const sum = ratings.reduce((total, rating) => total + rating.rating, 0);
    return (sum / ratings.length).toFixed(1);
  };
  
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300"
    >
      <div className="relative h-48">
        <Image
          src={course.courseThumbnail || '/images/course-placeholder.jpg'}
          alt={course.courseTitle}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover w-full"
        />
        {hasDiscount && (
          <div className="absolute top-3 right-3 bg-red-500 text-white px-2 py-1 rounded-md text-sm font-medium">
            {discount}% OFF
          </div>
        )}
      </div>
      
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
            {course.courseTitle.length > 30
              ? course.courseTitle.slice(0, 30) + '...'
              : course.courseTitle}
          </h3>
          <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-md">
            {(categoryLabels[course.courseCategory] || 'Law').length > 10
              ? (categoryLabels[course.courseCategory] || 'Law').slice(0, 10) + '…'
              : (categoryLabels[course.courseCategory] || 'Law')}
          </span>
        </div>

        <p className="text-sm text-gray-600 mt-2 mb-3">
          By {course?.educator?.name || 'Unknown Educator'}
        </p>
        
        <div className="flex items-center">
          <div className="flex items-center bg-blue-50 px-2 py-1 rounded-md">
            <span className="text-lg font-semibold text-blue-600 mr-1">
              {calculateRating(course)}
            </span>
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <svg 
                  key={i} 
                  className={`w-4 h-4 ${i < Math.floor(calculateRating(course)) ? 'text-yellow-400' : 'text-gray-300'}`} 
                  fill="currentColor" 
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="ml-1 text-sm text-gray-600">
              ({course?.courseRatings?.length || 0})
            </span>
          </div>
        </div>
        
        <div className="mt-4 flex items-center justify-between">
          <div>
            <div className="text-xl font-bold text-gray-900">
              {currency}{discountedPrice.toFixed(0)}
            </div>
            {hasDiscount && (
              <div className="text-sm text-gray-500 line-through">
                {currency}{coursePrice.toFixed(0)}
              </div>
            )}
          </div>
          
          <Link href={`/courses/${course._id}`}>
            <button className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200">
              View Details
            </button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}