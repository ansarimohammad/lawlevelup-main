'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import React from 'react';

export default function CourseDetailsPage({ params }) {
  const courseId = React.use(params).id;
  const { getToken, userId } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [courseData, setCourseData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchCourseDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const token = await getToken();
        const response = await fetch(`/api/educator/course-details?courseId=${courseId}`, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch course details');
        }
        
        const data = await response.json();
        console.log('Fetched course data:', data); // Log data for debugging
        setCourseData(data);
      } catch (err) {
        console.error('Error fetching course details:', err);
        setError(err.message || 'Failed to load course details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    if (userId && courseId) {
      fetchCourseDetails();
    }
  }, [getToken, userId, courseId]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const calculateDiscountedPrice = (price, discount) => {
    if (!discount) return price;
    return price - (price * discount / 100);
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
            onClick={() => router.back()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!courseData || !courseData.course) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <p className="text-center text-gray-500">No course data available.</p>
      </div>
    );
  }

  const { course, enrollmentStats } = courseData;

  return (
    <div>
      <div className="mb-6">
        <Link href="/educator/my-courses" className="text-blue-600 hover:text-blue-800 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to My Courses
        </Link>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {/* Course Header */}
        <div className="relative h-64 bg-blue-600">
          {course.courseThumbnail ? (
            <Image
              src={course.courseThumbnail}
              alt={course.courseTitle}
              layout="fill"
              objectFit="cover"
              className="opacity-50"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
          )}
          
          <div className="absolute inset-0 bg-black bg-opacity-30 flex items-end">
            <div className="p-6 text-white">
              <div className="flex items-center mb-2">
                <h1 className="text-2xl md:text-3xl font-bold">{course.courseTitle}</h1>
                <span className={`ml-3 inline-block px-2 py-1 text-xs font-medium rounded-full ${
                  course.isPublished ? 'bg-green-500 bg-opacity-90' : 'bg-yellow-500 bg-opacity-90'
                }`}>
                  {course.isPublished ? 'Published' : 'Draft'}
                </span>
              </div>
              <p className="text-sm md:text-base opacity-90 mb-4 max-w-3xl">{course.courseDescription}</p>
              <div className="flex items-center text-sm">
                <span>Created on {formatDate(course.createdAt)}</span>
                <span className="mx-2">•</span>
                <span>Last updated on {formatDate(course.updatedAt)}</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-gray-200 border-b border-gray-200">
          <div className="p-4 text-center">
            <p className="text-sm text-gray-500">Price</p>
            <div className="mt-1">
              <span className="text-lg font-semibold text-gray-900">
                {formatCurrency(calculateDiscountedPrice(course.coursePrice, course.discount))}
              </span>
              {course.discount > 0 && (
                <span className="ml-2 text-sm text-gray-500 line-through">
                  {formatCurrency(course.coursePrice)}
                </span>
              )}
            </div>
            {course.discount > 0 && (
              <p className="text-xs text-green-600">{course.discount}% off</p>
            )}
          </div>
          
          <div className="p-4 text-center">
            <p className="text-sm text-gray-500">Students</p>
            <p className="mt-1 text-lg font-semibold text-gray-900">
              {enrollmentStats.totalEnrolled}
            </p>
          </div>
          
          <div className="p-4 text-center">
            <p className="text-sm text-gray-500">Content</p>
            <p className="mt-1 text-lg font-semibold text-gray-900">
              {course.courseContent ? course.courseContent.length : 0} Chapters
            </p>
          </div>
          
          <div className="p-4 text-center">
            <p className="text-sm text-gray-500">Avg. Completion</p>
            <p className="mt-1 text-lg font-semibold text-gray-900">
              {enrollmentStats.progress.averageProgress}%
            </p>
          </div>
        </div>
        
        {/* Tabs Navigation */}
        <div className="border-b border-gray-200">
          <nav className="flex">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-3 text-sm font-medium border-b-2 ${
                activeTab === 'overview'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('content')}
              className={`px-4 py-3 text-sm font-medium border-b-2 ${
                activeTab === 'content'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Course Content
            </button>
            <button
              onClick={() => setActiveTab('students')}
              className={`px-4 py-3 text-sm font-medium border-b-2 ${
                activeTab === 'students'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Students
            </button>
          </nav>
        </div>
        
        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'overview' && (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">Course Information</h2>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <dl className="divide-y divide-gray-200">
                      <div className="py-3 flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">Course ID</dt>
                        <dd className="text-sm text-gray-900">{course._id}</dd>
                      </div>
                      <div className="py-3 flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">Educator ID</dt>
                        <dd className="text-sm text-gray-900">{course.educator}</dd>
                      </div>
                      <div className="py-3 flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">Created On</dt>
                        <dd className="text-sm text-gray-900">{formatDate(course.createdAt)}</dd>
                      </div>
                      <div className="py-3 flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">Last Updated</dt>
                        <dd className="text-sm text-gray-900">{formatDate(course.updatedAt)}</dd>
                      </div>
                      <div className="py-3 flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">Status</dt>
                        <dd className="text-sm">
                          <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${
                            course.isPublished ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {course.isPublished ? 'Published' : 'Draft'}
                          </span>
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
                
                <div>
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">Enrollment Statistics</h2>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <dl className="divide-y divide-gray-200">
                      <div className="py-3 flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">Total Students</dt>
                        <dd className="text-sm font-semibold text-gray-900">{enrollmentStats.totalEnrolled}</dd>
                      </div>
                      <div className="py-3 flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">Total Revenue</dt>
                        <dd className="text-sm font-semibold text-gray-900">
                          {formatCurrency(enrollmentStats.purchases.reduce((total, purchase) => total + purchase.amount, 0) / 100)}
                        </dd>
                      </div>
                      <div className="py-3 flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">Average Progress</dt>
                        <dd className="text-sm font-semibold text-gray-900">{enrollmentStats.progress.averageProgress}%</dd>
                      </div>
                      <div className="py-3 flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">Completions</dt>
                        <dd className="text-sm font-semibold text-gray-900">
                          {enrollmentStats.progress.completedCount} / {enrollmentStats.totalEnrolled}
                        </dd>
                      </div>
                      <div className="py-3 flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">Latest Purchase</dt>
                        <dd className="text-sm text-gray-900">
                          {enrollmentStats.purchases.length > 0 
                            ? formatDate(enrollmentStats.purchases[0].createdAt)
                            : 'No purchases yet'}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>
              
              <div className="mt-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h2>
                {enrollmentStats.purchases.length > 0 ? (
                  <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Student ID
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Amount
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Date
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {enrollmentStats.purchases.map((purchase) => (
                          <tr key={purchase._id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {purchase.userId}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {formatCurrency(purchase.amount / 100)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {formatDate(purchase.createdAt)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="inline-block px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                                {purchase.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center bg-gray-50 p-6 rounded-lg">No purchase activity yet.</p>
                )}
              </div>
            </div>
          )}
          
          {activeTab === 'content' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">Course Content</h2>
                <Link 
                  href={`/educator/edit-course/${course._id}`}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-blue-700 bg-white hover:bg-blue-50"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Edit Content
                </Link>
              </div>
              
              {course.courseContent && course.courseContent.length > 0 ? (
                <div className="space-y-4">
                  {course.courseContent.map((chapter, index) => (
                    <div key={chapter.chapterId} className="border border-gray-200 rounded-lg overflow-hidden">
                      <div className="bg-gray-50 px-4 py-3 flex items-center">
                        <span className="w-6 h-6 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center font-medium text-sm mr-2">
                          {chapter.chapterOrder || index + 1}
                        </span>
                        <h3 className="font-medium text-gray-800">{chapter.chapterTitle}</h3>
                      </div>
                      
                      <div className="divide-y divide-gray-200">
                        {chapter.chapterContent && chapter.chapterContent.length > 0 ? (
                          chapter.chapterContent.map((lecture, lectureIndex) => (
                            <div key={lecture.lectureId} className="px-4 py-3 flex items-start">
                              <span className="w-5 h-5 bg-gray-100 text-gray-700 rounded-full flex items-center justify-center font-medium text-xs mr-2 mt-0.5">
                                {lecture.lectureOrder || lectureIndex + 1}
                              </span>
                              <div className="flex-1">
                                <h4 className="text-sm font-medium text-gray-800">{lecture.lectureTitle}</h4>
                                <div className="mt-1 flex items-center text-xs text-gray-500">
                                  {lecture.lectureUrl && lecture.lectureUrl.includes('youtu') && (
                                    <span className="flex items-center mr-3">
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-1 text-red-600" viewBox="0 0 20 20" fill="currentColor">
                                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                                        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                                      </svg>
                                      YouTube Video
                                    </span>
                                  )}
                                  <span className="flex items-center mr-3">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    {lecture.lectureDuration} min
                                  </span>
                                  {lecture.isPreviewFree && (
                                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded">
                                      Preview
                                    </span>
                                  )}
                                </div>
                              </div>
                              <a 
                                href={lecture.lectureUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-800 text-sm"
                              >
                                View
                              </a>
                            </div>
                          ))
                        ) : (
                          <div className="px-4 py-3 text-sm text-gray-500">No lectures in this chapter.</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center bg-gray-50 p-6 rounded-lg">No content added to this course yet.</p>
              )}
            </div>
          )}
          
          {activeTab === 'students' && (
            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Enrolled Students</h2>
              
              {enrollmentStats.enrolledStudents && enrollmentStats.enrolledStudents.length > 0 ? (
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Student
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Email
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Student ID
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {enrollmentStats.enrolledStudents.map((student) => (
                        <tr key={student.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-8 w-8">
                                {student.imageUrl ? (
                                  <Image 
                                    src={student.imageUrl} 
                                    alt={student.name}
                                    width={32}
                                    height={32}
                                    className="rounded-full"
                                  />
                                ) : (
                                  <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                                    <span className="text-xs font-medium text-gray-500">
                                      {student.name.charAt(0).toUpperCase()}
                                    </span>
                                  </div>
                                )}
                              </div>
                              <div className="ml-3">
                                <p className="text-sm font-medium text-gray-900">{student.name}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {student.email}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {student.id}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-500 text-center bg-gray-50 p-6 rounded-lg">No students enrolled in this course yet.</p>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Action Buttons */}
      <div className="mt-6 flex justify-end space-x-3">
        <Link
          href={`/educator/edit-course/${course._id}`}
          className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50"
        >
          Edit Course
        </Link>
        <Link
          href={`/courses/${course._id}`}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          target="_blank"
        >
          View Public Page
        </Link>
      </div>
    </div>
  );
} 