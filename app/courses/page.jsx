'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CourseCard from '@/components/CourseCard';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function CoursesList() {
  const searchParams = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    totalItems: 0
  });
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    search: searchParams.get('search') || '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });
  
  // Categories for the filter
  const categories = [
    'law',
    'constitution',
    'criminal',
    'civil',
    'corporate',
    'intellectual',
    'international',
    'environmental',
    'tax',
    'other'
  ];
  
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
  
  useEffect(() => {
    fetchCourses();
  }, [pagination.page, filters.category, filters.search, filters.sortBy, filters.sortOrder]);
  
  const fetchCourses = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const params = new URLSearchParams();
      params.append('page', pagination.page);
      params.append('limit', 9);
      
      if (filters.category) params.append('courseCategory', filters.category);
      if (filters.search) params.append('search', filters.search);
      if (filters.sortBy) params.append('sortBy', filters.sortBy);
      if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
      
      console.log('Fetching courses with params:', params.toString());
      
      const response = await fetch(`/api/courses?${params.toString()}`);
      
      if (!response.ok) throw new Error('Failed to fetch courses');
      
      const data = await response.json();
      console.log('Courses received:', data.courses.length);
      setCourses(data.courses);
      setPagination(data.pagination);
    } catch (err) {
      console.error('Error fetching courses:', err);
      setError('Failed to load courses. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleCategoryChange = (category) => {
    setFilters(prev => ({
      ...prev,
      category: prev.category === category ? '' : category
    }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };
  
  const handleSearchChange = (e) => {
    setFilters(prev => ({ ...prev, search: e.target.value }));
  };
  
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchCourses();
  };
  
  const handleSortChange = (e) => {
    const [sortBy, sortOrder] = e.target.value.split('-');
    setFilters(prev => ({ ...prev, sortBy, sortOrder }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };
  
  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;
    console.log('Changing page to:', newPage);
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const calculateRating = (course) => {
    const ratings = course.courseRatings || [];
    if (ratings.length === 0) return 0;
    const sum = ratings.reduce((total, rating) => total + rating.rating, 0);
    return (sum / ratings.length).toFixed(1);
  };
  
  // Clear all filters and reset to defaults
  const clearFilters = () => {
    setFilters({
      category: '',
      search: '',
      sortBy: 'createdAt',
      sortOrder: 'desc'
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  };
  
  return (
    <>
      <Navbar />
      
      <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
        {/* Hero Section */}
        <div className="relative bg-blue-600 text-white py-24">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 opacity-90"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <h1 className="text-4xl md:text-5xl font-bold mb-4">Explore Our Legal Courses</h1>
              <p className="text-xl text-blue-100 max-w-2xl mx-auto">
                Discover comprehensive legal education taught by industry experts
              </p>
            </motion.div>
          </div>
                </div>
                
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Search and Filters */}
          <div className="mb-12">
            <div className="flex flex-col md:flex-row gap-4 items-center mb-8">
              <form onSubmit={handleSearchSubmit} className="w-full md:w-2/3">
                  <div className="relative">
                    <input
                      type="text"
                    placeholder="Search for courses..."
                      value={filters.search}
                      onChange={handleSearchChange}
                    className="w-full pl-12 pr-4 py-3 bg-white rounded-full border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 text-gray-700"
                    />
                    <button
                      type="submit"
                    className="absolute left-4 top-1/2 transform -translate-y-1/2"
                    >
                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </button>
                  </div>
                </form>
                
                  <select
                    value={`${filters.sortBy}-${filters.sortOrder}`}
                    onChange={handleSortChange}
                className="w-full md:w-1/3 pl-4 pr-10 py-3 bg-white rounded-full border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 text-gray-700 cursor-pointer"
                  >
                <option value="createdAt-desc">Latest Courses</option>
                <option value="createdAt-asc">Oldest Courses</option>
                    <option value="coursePrice-asc">Price: Low to High</option>
                    <option value="coursePrice-desc">Price: High to Low</option>
                <option value="rating-desc">Top Rated</option>
                  </select>
                </div>

            {/* Category Tags */}
            <div className="flex flex-wrap gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleCategoryChange('')}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  filters.category === ''
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All Courses
              </motion.button>
              {categories.map(category => (
                <motion.button
                  key={category}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleCategoryChange(category)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                    filters.category === category
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {categoryLabels[category]}
                </motion.button>
              ))}
            </div>
              </div>
              
              {/* Results Count */}
              {!isLoading && (
            <div className="text-sm text-gray-600 mb-6">
                  Showing {courses.length} of {pagination.totalItems} courses
                </div>
              )}
          
          {/* Courses Grid */}
            {isLoading ? (
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
              </div>
            ) : error ? (
            <div className="p-6 bg-red-50 rounded-xl text-center">
              <svg className="mx-auto h-12 w-12 text-red-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <p className="text-red-700">{error}</p>
              </div>
            ) : courses.length > 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {courses.map((course, index) => (
                <motion.div
                  key={course._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <CourseCard course={course} />
                </motion.div>
                ))}
            </motion.div>
            ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
                <h3 className="text-xl font-medium text-gray-900 mb-2">No courses found</h3>
                <p className="text-gray-600 mb-6">Try adjusting your filters or search query</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                  onClick={clearFilters}
                className="px-6 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors duration-200 shadow-lg"
                >
                  Clear Filters
              </motion.button>
            </motion.div>
            )}
          
          {/* Pagination */}
          {pagination.totalPages > 1 && !isLoading && (
            <div className="flex justify-center mt-12">
              <nav className="flex items-center space-x-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="px-4 py-2 rounded-full bg-white border-2 border-gray-200 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:border-blue-500 transition-all duration-200"
                >
                  Previous
                </motion.button>
                
                {Array.from({ length: pagination.totalPages }).map((_, index) => {
                  const pageNum = index + 1;
                  if (
                    pageNum === 1 ||
                    pageNum === pagination.totalPages ||
                    (pageNum >= pagination.page - 1 && pageNum <= pagination.page + 1)
                  ) {
                    return (
                      <motion.button
                        key={pageNum}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          pagination.page === pageNum
                            ? 'bg-blue-600 text-white'
                            : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-blue-500'
                        } transition-all duration-200`}
                      >
                        {pageNum}
                      </motion.button>
                    );
                  } else if (
                    pageNum === 2 ||
                    pageNum === pagination.totalPages - 1
                  ) {
                    return (
                      <span
                        key={`ellipsis-${pageNum}`}
                        className="px-2 text-gray-400"
                      >
                        ...
                      </span>
                    );
                  }
                  return null;
                })}
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                  className="px-4 py-2 rounded-full bg-white border-2 border-gray-200 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:border-blue-500 transition-all duration-200"
                >
                  Next
                </motion.button>
              </nav>
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </>
  );
} 