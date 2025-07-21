import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import EnrollButton from '@/components/EnrollButton';
import PaymentNotification from '@/components/PaymentNotification';

export default async function CourseDetailPage({ params, searchParams }) {
  const { id } = params;
  const headersList = headers();
  const protocol = process.env.NODE_ENV === 'development' ? 'http' : 'https';
  const host = headersList.get('host');
  
  // Check if there's a success or canceled parameter in the URL
  const success = searchParams?.success === 'true';
  const canceled = searchParams?.canceled === 'true';

  try {
    console.log(`Fetching course with ID: ${id}`);
    // Fetch course data from the API using absolute URL
    const res = await fetch(`${protocol}://${host}/api/courses/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store' // Disable cache to ensure fresh data
    });

    if (!res.ok) {
      console.error(`Error fetching course: ${res.status} ${res.statusText}`);
      const errorData = await res.json().catch(() => ({}));
      console.error('Error details:', errorData);
      
      if (res.status === 404) {
        notFound();
      }
      throw new Error(`Failed to fetch course: ${res.status} ${res.statusText}`);
    }

    const course = await res.json();
    console.log('Course data received:', { 
      id: course._id,
      title: course.courseTitle,
      hasContent: Boolean(course.courseContent)
    });

    if (!course || !course.courseTitle) {
      console.error('Invalid course data received:', course);
      notFound();
    }

    // Calculate ratings
    const calculateRating = (course) => {
      const ratings = course.courseRatings || [];
      if (ratings.length === 0) return { score: 0, count: 0 };
      const sum = ratings.reduce((total, rating) => total + rating.rating, 0);
      return { 
        score: (sum / ratings.length).toFixed(1),
        count: ratings.length
      };
    };

    const { score: ratingScore, count: ratingCount } = calculateRating(course);
    const enrolledCount = course.enrolledStudents?.length || 0;
    
    // Calculate discounted price
    const originalPrice = course.coursePrice || 0;
    const discount = course.discount || 0;
    const discountedPrice = originalPrice - (originalPrice * discount / 100);

    return (
      <>
        <PaymentNotification />
        <Navbar />
        <main className="bg-gradient-to-b from-white to-gray-50">
          {/* Hero Section */}
          <div className="bg-blue-600 text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="flex flex-col lg:flex-row gap-8 items-center">
                <div className="flex-1 space-y-4">
                  <div className="flex items-center space-x-2">
                    <span className="px-3 py-1 bg-blue-700 rounded-full text-sm font-medium">
                      {course.category || 'Law Course'}
                    </span>
                    {discount > 0 && (
                      <span className="px-3 py-1 bg-red-500 rounded-full text-sm font-medium">
                        {discount}% OFF
                      </span>
                    )}
                  </div>

                  <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight">
                    {course.courseTitle}
                  </h1>
                  
                  <p className="text-blue-100 text-lg md:text-xl max-w-2xl">
                    {course.courseDescription}
                  </p>
                  
                  <div className="flex flex-wrap items-center gap-6">
                    <div className="flex items-center">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <svg 
                            key={i} 
                            className={`w-5 h-5 ${i < Math.floor(ratingScore) ? 'text-yellow-300' : 'text-blue-300'}`} 
                            fill="currentColor" 
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                      <span className="ml-2 text-lg font-medium">
                        {ratingScore} ({ratingCount} {ratingCount === 1 ? 'rating' : 'ratings'})
                      </span>
                    </div>
                    
                    <div className="flex items-center">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                      <span>{enrolledCount} {enrolledCount === 1 ? 'student' : 'students'} enrolled</span>
                    </div>

                    {course?.educator?.name && (
                      <div className="flex items-center">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <span>By {course.educator.name}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="w-full lg:w-1/3 max-w-md">
                  <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    {course.courseThumbnail ? (
                      <div className="relative h-48 w-full">
                        <img 
                          src={course.courseThumbnail} 
                          alt={course.courseTitle}
                          className="object-cover w-full h-full"
                        />
                      </div>
                    ) : (
                      <div className="relative h-48 w-full">
                        <img 
                          src="/images/course-placeholder.jpg" 
                          alt={course.courseTitle}
                          className="object-cover w-full h-full"
                        />
                      </div>
                    )}

                    <div className="p-6 space-y-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-3xl font-bold text-gray-900">
                            ₹{discountedPrice.toFixed(0)}
                          </div>
                          {discount > 0 && (
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-gray-500 line-through">
                                ₹{originalPrice.toFixed(0)}
                              </span>
                              <span className="text-red-600 text-sm font-medium">
                                {discount}% off
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {course.isEnrolled ? (
                        <Link href={`/my-enrollments`}>
                          <button className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-lg font-medium text-lg transition-colors duration-200 flex items-center justify-center gap-2 shadow-lg">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Access Course
                          </button>
                        </Link>
                      ) : (
                        <EnrollButton 
                          courseId={course._id} 
                          courseTitle={course.courseTitle}
                          originalPrice={course.coursePrice}
                          discountedPrice={discountedPrice}
                        />
                      )}

                      <div className="flex flex-col gap-3 text-gray-600">
                        <div className="flex items-center gap-3">
                          <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>Full lifetime access</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>Access on mobile and desktop</span>
                        </div>
                        {course?.courseContent?.length > 0 && (
                          <div className="flex items-center gap-3">
                            <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>{course.courseContent.length} {course.courseContent.length === 1 ? 'module' : 'modules'}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {/* Course Content Section */}
            {course.courseContent && course.courseContent.length > 0 && (
              <div className="mb-16">
                <h2 className="text-2xl md:text-3xl font-bold mb-8 text-gray-900">Course Content</h2>
                <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
                  <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                    <div className="text-lg font-medium text-gray-900">
                      {course.courseContent.length} {course.courseContent.length === 1 ? 'Module' : 'Modules'} •{' '}
                      {course.courseContent.reduce((total, chapter) => 
                        total + (chapter.chapterContent?.length || 0), 0)} Lessons
                    </div>
                  </div>
                  
                  <div className="divide-y divide-gray-100">
                    {course.courseContent.map((chapter, index) => (
                      <div key={chapter.chapterId || index} className="p-0">
                        <div className="p-4 bg-white hover:bg-gray-50 transition-colors duration-200">
                          <div className="flex items-center justify-between cursor-pointer">
                            <div className="flex items-center gap-3">
                              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-medium">
                                {index + 1}
                              </div>
                              <h3 className="text-lg font-semibold text-gray-900">
                                {chapter.chapterTitle}
                              </h3>
                            </div>
                            
                            {chapter.chapterContent && Array.isArray(chapter.chapterContent) && (
                              <div className="text-sm text-gray-600">
                                {chapter.chapterContent.length} {chapter.chapterContent.length === 1 ? 'lesson' : 'lessons'}
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {chapter.chapterContent && Array.isArray(chapter.chapterContent) && (
                          <ul className="bg-gray-50 px-4 py-2 space-y-2">
                            {chapter.chapterContent.map((lecture, lectureIndex) => (
                              <li 
                                key={lecture.lectureId || lectureIndex}
                                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-100 transition-colors duration-150"
                              >
                                <div className="flex items-center gap-3">
                                  <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                  <span className="text-gray-700">{lecture.lectureTitle}</span>
                                </div>

                                {lecture.isPreviewFree && (
                                  <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                                    Preview
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* What You'll Learn Section */}
            <div className="mb-16">
              <h2 className="text-2xl md:text-3xl font-bold mb-8 text-gray-900">What You'll Learn</h2>
              <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    "Understand core legal principles and concepts",
                    "Apply legal reasoning to complex case scenarios",
                    "Navigate legal research methodologies efficiently",
                    "Develop critical analysis skills for legal documents",
                    "Master legal writing techniques and argumentation",
                    "Build confidence in legal proceedings and presentations"
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <svg className="w-5 h-5 text-green-500 mt-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-gray-700">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* About the Instructor */}
            {course?.educator?.name && (
              <div className="mb-16">
                <h2 className="text-2xl md:text-3xl font-bold mb-8 text-gray-900">About the Instructor</h2>
                <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                    <div className="w-24 h-24 relative">
                      {course.educator.imageUrl ? (
                        <img 
                          src={course.educator.imageUrl} 
                          alt={course.educator.name}
                          className="rounded-full object-cover w-full h-full"
                        />
                      ) : (
                        <div className="w-24 h-24 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-2xl font-bold">
                          {course.educator.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    
                    <div>
                      <h3 className="text-xl font-semibold mb-2">{course.educator.name}</h3>
                      <p className="text-gray-700 mb-4">
                        Legal expert with extensive experience in teaching complex legal concepts in an accessible way.
                      </p>
                      <div className="flex flex-wrap gap-4">
                        <div className="flex items-center gap-2">
                          <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                          </svg>
                          <span className="text-gray-700">Expert Instructor</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                          </svg>
                          <span className="text-gray-700">Legal Professional</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Ratings & Reviews Section (placeholder) */}
            <div className="mb-16">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Student Feedback</h2>
                {ratingCount > 0 && (
                  <button className="text-blue-600 hover:text-blue-800 font-medium">
                    See all reviews
                  </button>
                )}
              </div>
              
              {ratingCount > 0 ? (
                <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                  <div className="flex flex-col lg:flex-row gap-8">
                    <div className="flex-1">
                      <div className="flex flex-col items-center justify-center h-full">
                        <div className="text-6xl font-bold text-gray-900">{ratingScore}</div>
                        <div className="flex my-3">
                          {[...Array(5)].map((_, i) => (
                            <svg 
                              key={i} 
                              className={`w-6 h-6 ${i < Math.floor(ratingScore) ? 'text-yellow-400' : 'text-gray-300'}`} 
                              fill="currentColor" 
                              viewBox="0 0 20 20"
                            >
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                        <div className="text-gray-600">{ratingCount} {ratingCount === 1 ? 'rating' : 'ratings'}</div>
                      </div>
                    </div>
                    
                    <div className="flex-[2]">
                      {/* Sample reviews - replace with actual reviews if available */}
                      <div className="space-y-6">
                        <div>
                          <div className="flex items-center mb-2">
                            <div className="flex">
                              {[...Array(5)].map((_, i) => (
                                <svg 
                                  key={i} 
                                  className={`w-5 h-5 ${i < 5 ? 'text-yellow-400' : 'text-gray-300'}`} 
                                  fill="currentColor" 
                                  viewBox="0 0 20 20"
                                >
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                              ))}
                            </div>
                            <div className="ml-3">
                              <h4 className="font-medium text-gray-900">Excellent course!</h4>
                              <div className="text-sm text-gray-500">John D. • 2 weeks ago</div>
                            </div>
                          </div>
                          <p className="text-gray-700">
                            This course exceeded my expectations. The content is very well organized and the explanations are clear.
                          </p>
                        </div>
                        
                        <div>
                          <div className="flex items-center mb-2">
                            <div className="flex">
                              {[...Array(5)].map((_, i) => (
                                <svg 
                                  key={i} 
                                  className={`w-5 h-5 ${i < 4 ? 'text-yellow-400' : 'text-gray-300'}`} 
                                  fill="currentColor" 
                                  viewBox="0 0 20 20"
                                >
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                              ))}
                            </div>
                            <div className="ml-3">
                              <h4 className="font-medium text-gray-900">Very helpful</h4>
                              <div className="text-sm text-gray-500">Sarah M. • 1 month ago</div>
                            </div>
                          </div>
                          <p className="text-gray-700">
                            The instructor is very knowledgeable and presents the material in a way that's easy to understand.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-md p-8 border border-gray-100 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                    <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No Reviews Yet</h3>
                  <p className="text-gray-600">
                    Be the first to rate and review this course after enrollment!
                  </p>
                </div>
              )}
            </div>

            {/* FAQ Section */}
            <div className="mb-16">
              <h2 className="text-2xl md:text-3xl font-bold mb-8 text-gray-900">Frequently Asked Questions</h2>
              <div className="space-y-4">
                {[
                  {
                    question: "How long do I have access to the course?",
                    answer: "You will have lifetime access to this course once enrolled. You can revisit the materials anytime."
                  },
                  {
                    question: "Is there a certificate upon completion?",
                    answer: "Yes, you'll receive a certificate of completion once you finish all the modules in this course."
                  },
                  {
                    question: "Are there any prerequisites for this course?",
                    answer: "No specific prerequisites are required. This course is designed to be accessible to learners at various levels."
                  },
                  {
                    question: "Can I access the course on mobile devices?",
                    answer: "Yes, our platform is fully responsive. You can access all course materials on any device including smartphones and tablets."
                  }
                ].map((faq, index) => (
                  <div key={index} className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
                    <div className="p-5">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {faq.question}
                      </h3>
                      <p className="text-gray-700">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Call to Action */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl shadow-xl p-8 text-white">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold mb-4">Ready to start learning?</h2>
                  <p className="text-blue-100 max-w-lg">
                    Join thousands of students already taking this course and advance your legal career today.
                  </p>
                </div>
                
                {course.isPurchased ? (
                  <button className="bg-white hover:bg-gray-100 text-blue-600 py-3 px-8 rounded-lg font-medium text-lg transition-colors duration-200 whitespace-nowrap flex items-center justify-center gap-2 shadow-lg">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Start Learning Now
                  </button>
                ) : (
                  <button className="bg-white hover:bg-gray-100 text-blue-600 py-3 px-8 rounded-lg font-medium text-lg transition-colors duration-200 whitespace-nowrap flex items-center justify-center gap-2 shadow-lg">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    Enroll for ₹{discountedPrice.toFixed(0)}
                  </button>
                )}
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  } catch (error) {
    console.error('Error in CourseDetailPage:', error);
    throw error; // Let Next.js error boundary handle it
  }
} 