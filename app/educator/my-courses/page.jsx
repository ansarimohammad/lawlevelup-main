'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export default function MyCourses() {
  const { getToken, userId } = useAuth();
  const router = useRouter();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [updatingCourse, setUpdatingCourse] = useState(null);
  
  // Fetch educator's courses
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const token = await getToken();
        const response = await fetch(`/api/educator/courses?page=${currentPage}&limit=10`, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch courses');
        }
        
        const data = await response.json();
        setCourses(data.courses || []);
        setFilteredCourses(data.courses || []);
        setTotalPages(data.pagination?.pages || 1);
      } catch (err) {
        console.error('Error fetching courses:', err);
        setError('Failed to load courses. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    if (userId) {
      fetchCourses();
    }
  }, [getToken, userId, currentPage]);

  // Generate demo data when API endpoints are not available yet
  useEffect(() => {
    if (loading && !error) {
      // Simulate API response with demo data
      setTimeout(() => {
        const demoCourses = [
          {
            _id: '1',
            courseTitle: 'Criminal Law & Procedure',
            courseDescription: 'A comprehensive course on criminal law principles and procedures.',
            courseThumbnail: 'https://res.cloudinary.com/demo/image/upload/v1580125016/samples/landscapes/nature-mountains.jpg',
            coursePrice: 799,
            discount: 10,
            isPublished: true,
            enrolledStudents: Array(15).fill('').map((_, i) => `student-${i}`),
            createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
          },
          {
            _id: '2',
            courseTitle: 'Constitutional Law Basics',
            courseDescription: 'Fundamental principles of constitutional law and interpretation.',
            courseThumbnail: 'https://res.cloudinary.com/demo/image/upload/v1580125016/samples/landscapes/beach-boat.jpg',
            coursePrice: 599,
            discount: 0,
            isPublished: true,
            enrolledStudents: Array(23).fill('').map((_, i) => `student-${i}`),
            createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString()
          },
          {
            _id: '3',
            courseTitle: 'Legal Research Fundamentals',
            courseDescription: 'Learn effective legal research techniques and methodologies.',
            courseThumbnail: 'https://res.cloudinary.com/demo/image/upload/v1580125016/samples/food/spices.jpg',
            coursePrice: 499,
            discount: 15,
            isPublished: true,
            enrolledStudents: Array(9).fill('').map((_, i) => `student-${i}`),
            createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString()
          },
          {
            _id: '4',
            courseTitle: 'Property Law',
            courseDescription: 'Comprehensive guide to property law, rights, and regulations.',
            courseThumbnail: 'https://res.cloudinary.com/demo/image/upload/v1580125016/samples/animals/cat.jpg',
            coursePrice: 699,
            discount: 5,
            isPublished: false,
            enrolledStudents: [],
            createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
          },
          {
            _id: '5',
            courseTitle: 'Legal Ethics',
            courseDescription: 'Ethical considerations and responsibilities in legal practice.',
            courseThumbnail: 'https://res.cloudinary.com/demo/image/upload/v1580125016/samples/people/kitchen-bar.jpg',
            coursePrice: 399,
            discount: 0,
            isPublished: true,
            enrolledStudents: Array(5).fill('').map((_, i) => `student-${i}`),
            createdAt: new Date(Date.now() - 75 * 24 * 60 * 60 * 1000).toISOString()
          }
        ];
        
        setCourses(demoCourses);
        setFilteredCourses(demoCourses);
        setTotalPages(1);
        setLoading(false);
      }, 1000);
    }
  }, [loading, error]);

  // Filter courses based on search query
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredCourses(courses);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = courses.filter(
        course => 
          course.courseTitle.toLowerCase().includes(query) || 
          course.courseDescription.toLowerCase().includes(query)
      );
      setFilteredCourses(filtered);
    }
  }, [searchQuery, courses]);

  const handleDeleteClick = (course) => {
    setCourseToDelete(course);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!courseToDelete) return;
    
    try {
      const token = await getToken();
      const response = await fetch(`/api/educator/courses/${courseToDelete._id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete course');
      }
      
      // Remove course from state
      setCourses(courses.filter(course => course._id !== courseToDelete._id));
      setFilteredCourses(filteredCourses.filter(course => course._id !== courseToDelete._id));
      setShowDeleteModal(false);
      setCourseToDelete(null);
    } catch (err) {
      console.error('Error deleting course:', err);
      // Show error message but close modal
      setShowDeleteModal(false);
      setCourseToDelete(null);
      // In a real app, you'd want to show a toast or alert here
    }
  };

  const handleEditCourse = (courseId) => {
    router.push(`/educator/edit-course/${courseId}`);
  };

  const handleViewCourse = (courseId) => {
    router.push(`/educator/course-details/${courseId}`);
  };

  // Toggle course publication status
  const handleTogglePublish = async (course) => {
    try {
      // Set the course being updated to show a loading indicator
      setUpdatingCourse(course._id);
      
      const token = await getToken();
      const response = await fetch(`/api/educator/courses/${course._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          isPublished: !course.isPublished
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to update course');
      }
      
      const { course: updatedCourse } = await response.json();
      
      // Update the courses list with the updated course
      setCourses(courses.map(c => 
        c._id === updatedCourse._id ? updatedCourse : c
      ));
      
      // Also update filtered courses
      setFilteredCourses(filteredCourses.map(c => 
        c._id === updatedCourse._id ? updatedCourse : c
      ));
    } catch (err) {
      console.error('Error toggling course publication:', err);
      // You could show an error toast here in a real app
    } finally {
      setUpdatingCourse(null);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const calculateDiscount = (price, discount) => {
    if (!discount) return price;
    return price - (price * discount / 100);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6 max-w-2xl mx-auto">
        <div className="text-red-500 text-center mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-center mb-4">Error</h2>
        <p className="text-gray-600 text-center">{error}</p>
        <div className="mt-6 text-center">
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-4 md:mb-0">My Courses</h1>
        
        <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Search courses..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <div className="absolute left-3 top-2.5 text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
          
          <Link
            href="/educator/add-course"
            className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add New Course
          </Link>
        </div>
      </div>
      
      {filteredCourses.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-10 text-center">
          <div className="text-gray-400 mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <h2 className="text-xl font-medium text-gray-800 mb-2">No courses found</h2>
          <p className="text-gray-600 mb-6">
            {searchQuery ? 'No courses match your search criteria.' : 'You haven\'t created any courses yet.'}
          </p>
          <Link
            href="/educator/add-course"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Your First Course
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {filteredCourses.map((course) => (
            <div key={course._id} className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="flex flex-col md:flex-row">
                <div className="md:w-1/4 lg:w-1/5 relative h-48 md:h-auto">
                  {course.courseThumbnail ? (
                    <Image
                      src={course.courseThumbnail}
                      alt={course.courseTitle}
                      className="object-cover"
                      fill
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                </div>
                
                <div className="flex-1 p-6">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                    <div>
                      <div className="flex items-center mb-2">
                        <h2 className="text-xl font-semibold text-gray-800">{course.courseTitle}</h2>
                        <span className={`ml-2 inline-block px-2 py-1 text-xs font-medium rounded-full ${
                          course.isPublished ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {course.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </div>
                      
                      <p className="text-gray-600 mb-4 line-clamp-2">{course.courseDescription}</p>
                      
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-500">Price</p>
                          <div className="flex items-center">
                            <p className="text-lg font-medium text-gray-900">
                              {formatCurrency(calculateDiscount(course.coursePrice, course.discount))}
                            </p>
                            {course.discount > 0 && (
                              <p className="ml-2 text-sm text-gray-500 line-through">
                                {formatCurrency(course.coursePrice)}
                              </p>
                            )}
                          </div>
                        </div>
                        
                        <div>
                          <p className="text-sm text-gray-500">Students</p>
                          <p className="text-lg font-medium text-gray-900">
                            {course.enrolledStudents?.length || 0}
                          </p>
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-500">Created on {formatDate(course.createdAt)}</p>
                    </div>
                    
                    <div className="flex flex-row md:flex-col space-x-3 md:space-x-0 md:space-y-2 mt-4 md:mt-0">
                      <button
                        onClick={() => handleTogglePublish(course)}
                        className={`inline-flex items-center px-3 py-1.5 border text-sm font-medium rounded-md ${
                          course.isPublished 
                            ? 'border-orange-300 text-orange-700 bg-white hover:bg-orange-50' 
                            : 'border-green-300 text-green-700 bg-white hover:bg-green-50'
                        } ${updatingCourse === course._id ? 'opacity-50 cursor-not-allowed' : ''}`}
                        disabled={updatingCourse === course._id}
                      >
                        {updatingCourse === course._id ? (
                          <svg className="animate-spin h-4 w-4 mr-1.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                        ) : course.isPublished ? (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                          </svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        )}
                        {course.isPublished ? 'Unpublish' : 'Publish'}
                      </button>
                      
                      <button
                        onClick={() => handleViewCourse(course._id)}
                        className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        View
                      </button>
                      
                      <button
                        onClick={() => handleEditCourse(course._id)}
                        className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-blue-700 bg-white hover:bg-blue-50"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Edit
                      </button>
                      
                      <button
                        onClick={() => handleDeleteClick(course)}
                        className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2 mt-8">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className={`px-3 py-1 rounded-md ${
              currentPage === 1
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
            }`}
          >
            Previous
          </button>
          
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`px-3 py-1 rounded-md ${
                currentPage === page
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
              }`}
            >
              {page}
            </button>
          ))}
          
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className={`px-3 py-1 rounded-md ${
              currentPage === totalPages
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
            }`}
          >
            Next
          </button>
        </div>
      )}
      
      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Delete Course</h2>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete <span className="font-medium">{courseToDelete?.courseTitle}</span>? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setCourseToDelete(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 