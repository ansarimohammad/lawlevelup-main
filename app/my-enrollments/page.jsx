'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import ProtectedRoute from '@/components/ProtectedRoute';
import { ROLES } from '@/lib/auth-client';

export default function MyEnrollmentsPage() {
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [progressData, setProgressData] = useState({});
  const { getToken } = useAuth();
  const router = useRouter();

  // Fetch enrolled courses
  const fetchEnrolledCourses = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const token = await getToken();
      const response = await fetch('/api/user/enrollments', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch enrolled courses');
      }

      const data = await response.json();
      console.log("Enrolled courses data:", data); // Debug log
      
      if (data.enrolledCourses && Array.isArray(data.enrolledCourses)) {
        setEnrolledCourses(data.enrolledCourses);
        
        // After fetching courses, get progress for each one
        if (data.enrolledCourses.length > 0) {
          await fetchProgressForCourses(data.enrolledCourses);
        } else {
          setIsLoading(false);
        }
      } else {
        console.error("Invalid enrolledCourses data:", data);
        setEnrolledCourses([]);
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error fetching enrolled courses:', error);
      setError(error.message || 'Failed to fetch enrolled courses');
      setIsLoading(false);
    }
  };

  // Fetch progress for all courses
  const fetchProgressForCourses = async (courses) => {
    try {
      const token = await getToken();
      const progressPromises = courses.map(async (course) => {
        try {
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
        } catch (err) {
          console.error(`Error fetching progress for course ${course._id}:`, err);
          return { courseId: course._id, progress: { percentage: 0 } };
        }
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

  useEffect(() => {
    fetchEnrolledCourses();
  }, []);

  const refreshEnrollments = () => {
    fetchEnrolledCourses();
  };

  return (
    <ProtectedRoute requiredRole={ROLES.STUDENT}>
      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">My Enrollments</h1>
          <button 
            onClick={refreshEnrollments}
            className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2 px-4 rounded-md transition-colors flex items-center"
          >
            <span>Refresh</span>
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            <p>{error}</p>
            <button 
              onClick={refreshEnrollments} 
              className="text-red-700 underline mt-2"
            >
              Try Again
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : enrolledCourses.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <h2 className="text-2xl font-semibold mb-4">No courses enrolled yet</h2>
            <p className="text-gray-600 mb-6">
              You haven't enrolled in any courses. Browse our course catalog to find courses that interest you.
            </p>
            <Link href="/courses" className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-md transition-colors">
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrolledCourses.map((course) => (
              <div key={course._id} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="relative h-48">
                  <Image
                    src={course.thumbnailUrl || '/assets/images/course-placeholder.jpg'}
                    alt={course.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold mb-2">{course.title}</h3>
                  <p className="text-gray-500 mb-4">{course.shortDescription}</p>
                  
                  {/* Level */}
                  <div className="mb-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {course.level || 'Beginner'}
                    </span>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span>Progress</span>
                      <span>{progressData[course._id]?.percentage || 0}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div 
                        className="bg-blue-600 h-2.5 rounded-full" 
                        style={{ width: `${progressData[course._id]?.percentage || 0}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  {/* Completion status */}
                  {progressData[course._id]?.completed && (
                    <div className="mb-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Completed
                      </span>
                    </div>
                  )}
                  
                  <div className="flex justify-between">
                    <Link 
                      href={`/courses/${course._id}`}
                      className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                    >
                      View Details
                    </Link>
                    <Link 
                      href={`/courses/${course._id}/learn`}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 px-4 rounded"
                    >
                      {progressData[course._id]?.completed ? 'Review Course' : 'Continue Learning'}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </ProtectedRoute>
  );
} 