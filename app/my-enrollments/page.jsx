'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import ProtectedRoute from '@/components/ProtectedRoute';
import { ROLES } from '@/lib/auth-client';
import { motion } from 'framer-motion';
import styles from './enrollments.module.css';
import { useAppSelector } from '@/redux/hooks';

export default function MyEnrollmentsPage() {
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [progressData, setProgressData] = useState({});
  const [activeFilter, setActiveFilter] = useState('all');
  const { getToken } = useAuth();
  const router = useRouter();
  const { userData, loading: userLoading } = useAppSelector(state => state.user);

  // Force light mode for this page
  useEffect(() => {
    // Add a class to the HTML element to force light mode
    document.documentElement.classList.add('light-mode');
    document.documentElement.style.setProperty('--background', '#ffffff');
    document.documentElement.style.setProperty('--foreground', '#171717');
    document.body.style.backgroundColor = '#ffffff';
    document.body.style.color = '#171717';
    
    // Remove the class when the component unmounts
    return () => {
      document.documentElement.classList.remove('light-mode');
      // Don't reset the CSS variables on unmount to avoid flashing
    };
  }, []);

  // Fetch enrolled courses
  const fetchEnrolledCourses = async () => {
    try {
      setIsLoading(true);
      const token = await getToken();
      const response = await fetch('/api/user/enrollments', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch enrolled courses');
      }

      const data = await response.json();
      
      // Handle fallback user - may not have enrolled courses
      if (userData?._fallback || userData?._local) {
        // User is using fallback data, might not have real enrollments
        setEnrolledCourses(data.enrolledCourses || []);
        setIsLoading(false);
        return;
      }
      
      setEnrolledCourses(data.enrolledCourses || []);
      
      // After fetching courses, get progress for each one
      if (data.enrolledCourses && data.enrolledCourses.length > 0) {
        await fetchProgressForCourses(data.enrolledCourses);
      } else {
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error fetching enrolled courses:', error);
      setIsLoading(false);
    }
  };

  // Fetch progress for all courses
  const fetchProgressForCourses = async (courses) => {
    try {
      const token = await getToken();
      const progressPromises = courses.map(async (course) => {
        const response = await fetch(`/api/user/progress?courseId=${course._id}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
        
        if (!response.ok) {
          return { courseId: course._id, progress: { percentage: 0 } };
        }
        
        const data = await response.json();
        return { courseId: course._id, progress: data.progress };
      });
      
      const progressResults = await Promise.all(progressPromises);
      
      // Convert array of results to an object keyed by course ID
      const progressObject = {};
      progressResults.forEach((result) => {
        progressObject[result.courseId] = result.progress;
      });
      
      setProgressData(progressObject);
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching course progress:', error);
      setIsLoading(false);
    }
  };

  // Format purchase date
  const formatPurchaseDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Filter courses based on completion status
  const getFilteredCourses = () => {
    switch(activeFilter) {
      case 'completed':
        return enrolledCourses.filter(course => 
          progressData[course._id]?.completed === true
        );
      case 'in-progress':
        return enrolledCourses.filter(course => 
          progressData[course._id]?.percentage > 0 && 
          progressData[course._id]?.completed !== true
        );
      case 'not-started':
        return enrolledCourses.filter(course => 
          !progressData[course._id] || progressData[course._id]?.percentage === 0
        );
      default:
        return enrolledCourses;
    }
  };

  // Wait for user data to be loaded before fetching courses
  useEffect(() => {
    if (!userLoading && userData) {
      fetchEnrolledCourses();
    }
  }, [userLoading, userData]);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const courseVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <ProtectedRoute requiredRole={ROLES.STUDENT}>
      <main className={`container mx-auto px-4 py-12 max-w-7xl ${styles.enrollmentsPage}`}>
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Learning Journey</h1>
            <p className="text-gray-600 mt-2">Track your progress and continue your education</p>
          </div>
          
          <Link 
            href="/courses" 
            className="mt-4 md:mt-0 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition-colors inline-flex items-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Explore More Courses
          </Link>
        </div>

        {/* Filter Tabs */}
        {enrolledCourses.length > 0 && !isLoading && (
          <div className="mb-8">
            <div className="flex flex-wrap gap-2">
              <button 
                onClick={() => setActiveFilter('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors 
                  ${activeFilter === 'all' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                All Courses
              </button>
              <button 
                onClick={() => setActiveFilter('in-progress')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors 
                  ${activeFilter === 'in-progress' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                In Progress
              </button>
              <button 
                onClick={() => setActiveFilter('completed')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors 
                  ${activeFilter === 'completed' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                Completed
              </button>
              <button 
                onClick={() => setActiveFilter('not-started')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors 
                  ${activeFilter === 'not-started' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                Not Started
              </button>
            </div>
          </div>
        )}

        {isLoading || userLoading ? (
          <div className="flex flex-col justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            <p className="mt-4 text-gray-600">Loading your courses...</p>
          </div>
        ) : enrolledCourses.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center border border-gray-100">
            <div className="mb-6">
              <Image 
                src="/assets/images/course-placeholder.jpg"
                alt="No courses"
                width={200}
                height={200}
                className="mx-auto opacity-80"
              />
            </div>
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">Your learning journey awaits</h2>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              You haven't enrolled in any courses yet. Explore our catalog to find courses that match your interests and career goals.
            </p>
            <Link href="/courses" className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg transition-colors inline-block">
              Browse Course Catalog
            </Link>
          </div>
        ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {getFilteredCourses().map((course) => {
              return (
                <motion.div 
                  key={course._id} 
                  variants={courseVariants}
                  className={`${styles.courseCard}`}
                >
                  <div className="relative h-48">
                    <Image
                      src={course.thumbnailUrl || '/assets/images/course-placeholder.jpg'}
                      alt={course.title || "Course"}
                      fill
                      className="object-cover"
                    />
                    {progressData[course._id]?.completed && (
                      <div className="absolute top-0 right-0 bg-green-500 text-white px-3 py-1 rounded-bl-lg font-medium text-sm">
                        Completed
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-semibold mb-2 text-gray-800">{course.title || "Untitled Course"}</h3>
                    <p className="text-gray-600 mb-4 text-sm line-clamp-2">{course.shortDescription || "No description available"}</p>
                    
                    {/* Progress bar */}
                    <div className="mb-5">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-700 font-medium">Progress</span>
                        <span className="text-blue-600 font-medium">{progressData[course._id]?.percentage || 0}%</span>
                      </div>
                      <div className={`w-full ${styles.progressBarBg}`}>
                        <div 
                          className={`${styles.progressBarFill} ${
                            progressData[course._id]?.completed 
                              ? styles.progressBarCompleted 
                              : progressData[course._id]?.percentage > 0 
                                ? styles.progressBarInProgress 
                                : styles.progressBarNotStarted
                          }`}
                          style={{ width: `${progressData[course._id]?.percentage || 0}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    {/* Enrollment date */}
                    <div className="flex items-center mb-5 text-sm text-gray-500">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Enrolled on {formatPurchaseDate(course.purchaseDate)}
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Link 
                        href={`/courses/${course._id}/learn`}
                        className="grow bg-blue-600 hover:bg-blue-700 text-white text-center text-sm font-medium py-2.5 px-4 rounded-lg transition-colors"
                      >
                        {progressData[course._id]?.percentage > 0 ? 'Continue Learning' : 'Start Course'}
                      </Link>
                      <Link 
                        href={`/courses/${course._id}`}
                        className="grow-0 bg-gray-100 hover:bg-gray-200 text-gray-800 text-center text-sm font-medium py-2.5 px-4 rounded-lg transition-colors"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
        
        {/* Show message when filter returns no courses */}
        {enrolledCourses.length > 0 && getFilteredCourses().length === 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-5 text-center">
            <p className="text-blue-700">No courses match the selected filter.</p>
          </div>
        )}
      </main>
    </ProtectedRoute>
  );
} 