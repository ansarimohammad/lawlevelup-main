'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppSelector } from '@/redux/hooks';
import React from 'react';

export default function CourseLearnPage({ params }) {
  // Properly unwrap params using React.use()
  const courseId = React.use(params).id;
  
  const { getToken, userId, isLoaded, isSignedIn } = useAuth();
  const router = useRouter();
  const { userData } = useAppSelector(state => state.user);
  
  // Helper function to check if a URL is a YouTube URL
  const isYouTubeUrl = (url) => {
    if (!url) return false;
    // Check for various YouTube URL formats
    return /(?:youtube\.com\/(?:embed\/|watch\?(?:.*&)?v=)|youtu\.be\/)([^&\?\/]+)/.test(url);
  };

  // Helper function to extract YouTube video ID from URL
  const getYouTubeVideoId = (url) => {
    if (!url) return null;
    
    // Handle different YouTube URL formats
    const regexps = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\?\/]+)/,
      /youtube\.com\/watch\?.*v=([^&\?\/]+)/
    ];
    
    for (const regex of regexps) {
      const match = url.match(regex);
      if (match) {
        console.log(`YouTube ID extracted: ${match[1]} from URL: ${url}`);
        return match[1];
      }
    }
    
    console.log(`Failed to extract YouTube ID from URL: ${url}`);
    return null;
  };
  
  // Simple YouTube Embed Component
  const YouTubeEmbed = ({ videoId, onEnded }) => {
    return (
      <div className="absolute top-0 left-0 w-full h-full">
        <iframe
          src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1`}
          className="absolute top-0 left-0 w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title="YouTube video player"
          onLoad={() => {
            // Add event listener for message events from the iframe
            window.addEventListener('message', (event) => {
              // Check if the message is from YouTube
              if (event.origin !== 'https://www.youtube.com') return;
              
              try {
                const data = JSON.parse(event.data);
                // Check if the video has ended
                if (data.event === 'onStateChange' && data.info === 0 && onEnded) {
                  onEnded();
                }
              } catch (e) {
                // Not a JSON message, ignore
              }
            });
          }}
        />
      </div>
    );
  };
  
  const [course, setCourse] = useState(null);
  const [activeChapter, setActiveChapter] = useState(0);
  const [activeLecture, setActiveLecture] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [progress, setProgress] = useState({
    lectureCompleted: [],
    percentage: 0,
    completed: false
  });
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState('');
  
  const videoRef = useRef(null);

  // Fetch course data
  const fetchCourse = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = await getToken();
      if (!token) {
        throw new Error('Authentication token not available');
      }

      console.log('Fetching course with ID:', courseId);
      const response = await fetch(`/api/courses/${courseId}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        console.error('API Error:', response.status, response.statusText);
        if (response.status === 404) {
          throw new Error('Course not found');
        } else if (response.status === 401) {
          throw new Error('You are not authorized to access this course');
        } else {
          throw new Error('Failed to fetch course');
        }
      }
      
      const data = await response.json();
      console.log('Course data received:', {
        title: data.courseTitle,
        isEnrolled: data.isEnrolled,
        contentLength: data.courseContent?.length || 0
      });
      
      if (!data.isEnrolled) {
        console.error('User is not enrolled in this course');
        router.push(`/courses/${courseId}`);
        return;
      }
      
      setCourse(data);
      
      // Fetch progress after getting course data
      fetchProgress();
    } catch (err) {
      console.error('Error fetching course:', err);
      setError(err.message || 'Failed to load course. Please try again later.');
    } finally {
      setLoading(false);
    }
  };
  
  // Fetch user's progress for this course
  const fetchProgress = async () => {
    try {
      const token = await getToken();
      if (!token) {
        console.error('Authentication token not available for progress fetch');
        return;
      }

      console.log('Fetching progress for course:', courseId);
      const response = await fetch(`/api/user/progress?courseId=${courseId}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        console.error('Progress API Error:', response.status, response.statusText);
        // Continue with default progress rather than throwing an error
        return;
      }
      
      const data = await response.json();
      console.log('Progress data received:', {
        completed: data.progress?.completed,
        percentage: data.progress?.percentage,
        lecturesCompleted: data.progress?.lectureCompleted?.length || 0
      });
      
      setProgress(data.progress);
      
      // If there are completed lectures, set the active lecture to the next incomplete one
      if (data.progress.lectureCompleted.length > 0 && course?.courseContent) {
        findNextIncompleteLecture(data.progress.lectureCompleted);
      }
    } catch (err) {
      console.error('Error fetching progress:', err);
      // Don't set error state, just continue with default progress
    }
  };

  // Find the next incomplete lecture to show to the user
  const findNextIncompleteLecture = (completedLectures) => {
    if (!course?.courseContent) return;
    
    let foundNext = false;
    
    for (let i = 0; i < course.courseContent.length; i++) {
      const chapter = course.courseContent[i];
      if (!chapter.chapterContent) continue;
      
      for (let j = 0; j < chapter.chapterContent.length; j++) {
        const lecture = chapter.chapterContent[j];
        if (!completedLectures.includes(lecture.lectureId)) {
          setActiveChapter(i);
          setActiveLecture(j);
          foundNext = true;
          break;
        }
      }
      if (foundNext) break;
    }
  };

  // Mark lecture as complete
  const markLectureComplete = async (lectureId) => {
    try {
      const token = await getToken();
      await fetch('/api/user/progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId,
          lectureId,
          isCompleted: true
        })
      });
      
      // Update local progress state
      setProgress(prev => ({
        ...prev,
        lectureCompleted: [...prev.lectureCompleted, lectureId]
      }));
      
      // Fetch updated progress to get accurate percentage
      fetchProgress();
    } catch (err) {
      console.error('Error marking lecture complete:', err);
    }
  };

  // Check if a lecture is completed
  const isLectureCompleted = (lectureId) => {
    return progress.lectureCompleted.includes(lectureId);
  };

  // Handle lecture navigation
  const navigateToLecture = (chapterIndex, lectureIndex) => {
    setActiveChapter(chapterIndex);
    setActiveLecture(lectureIndex);
    
    // Reset video player when changing lectures
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
    }
  };

  // Handle lecture completion when video ends
  const handleVideoEnded = () => {
    const currentChapter = course?.courseContent?.[activeChapter];
    const currentLecture = currentChapter?.chapterContent?.[activeLecture];
    
    if (currentLecture && !isLectureCompleted(currentLecture.lectureId)) {
      markLectureComplete(currentLecture.lectureId);
    }
    
    // Auto-navigate to next lecture if available
    if (course && course.courseContent) {
      const currentChapter = course.courseContent[activeChapter];
      
      // If there's another lecture in this chapter
      if (activeLecture < currentChapter.chapterContent.length - 1) {
        navigateToLecture(activeChapter, activeLecture + 1);
      } 
      // If there's another chapter
      else if (activeChapter < course.courseContent.length - 1) {
        navigateToLecture(activeChapter + 1, 0);
      }
    }
  };

  // Get current lecture data
  const getCurrentLecture = () => {
    if (!course || !course.courseContent) {
      console.log('No course or course content available');
      return null;
    }
    
    const currentChapter = course.courseContent[activeChapter];
    if (!currentChapter || !currentChapter.chapterContent) {
      console.log('No chapter or chapter content available for index:', activeChapter);
      return null;
    }
    
    const lecture = currentChapter.chapterContent[activeLecture];
    if (lecture) {
      console.log('Current lecture:', {
        id: lecture.lectureId,
        title: lecture.lectureTitle,
        url: lecture.lectureUrl,
        isYouTube: lecture.lectureUrl ? isYouTubeUrl(lecture.lectureUrl) : false
      });
    } else {
      console.log('No lecture found at index:', activeLecture);
    }
    
    return lecture || null;
  };

  // Initial fetch
  useEffect(() => {
    if (isLoaded) {
      if (!isSignedIn) {
        console.log('User not signed in, redirecting to auth page');
        router.push(`/auth/signin?redirect_url=/courses/${courseId}/learn`);
        return;
      }
      
      console.log('Authentication loaded, fetching course data');
      fetchCourse();
    }
  }, [isLoaded, isSignedIn, courseId]);

  // Handle unauthorized access
  useEffect(() => {
    if (course && !loading) {
      if (!course.isEnrolled) {
        console.log('User not enrolled in course, redirecting to course page');
        router.push(`/courses/${courseId}`);
      }
    }
  }, [course, loading, courseId, router]);

  // Save notes to local storage
  useEffect(() => {
    const savedNotes = localStorage.getItem(`course_notes_${courseId}`);
    if (savedNotes) {
      setNotes(savedNotes);
    }
  }, [courseId]);

  const handleNotesChange = (e) => {
    const newNotes = e.target.value;
    setNotes(newNotes);
    localStorage.setItem(`course_notes_${courseId}`, newNotes);
  };

  const currentLecture = getCurrentLecture();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-lg font-medium text-gray-700">Loading your course...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="max-w-md p-8 bg-white rounded-lg shadow-lg text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Something went wrong</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link href="/my-enrollments" className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            Go to My Enrollments
          </Link>
        </div>
      </div>
    );
  }

  if (!course) {
    return null;
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Top Navigation */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="flex items-center justify-between px-4 py-2">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-md hover:bg-gray-100"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <Link href="/" className="text-xl font-bold text-blue-600">LawLevelUp</Link>
          </div>
          
          <div className="flex-1 mx-4">
            <h1 className="text-lg font-semibold text-gray-800 truncate">
              {course.courseTitle}
            </h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowNotes(!showNotes)}
              className={`p-2 rounded-md ${showNotes ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100 text-gray-600'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <Link href={`/courses/${courseId}`} className="p-2 rounded-md hover:bg-gray-100 text-gray-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </Link>
            <Link href="/my-enrollments" className="p-2 rounded-md hover:bg-gray-100 text-gray-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </Link>
          </div>
        </div>
        
        {/* Progress bar */}
        <div className="h-1 bg-gray-200">
          <div 
            className="h-1 bg-blue-600 transition-all duration-300" 
            style={{ width: `${progress.percentage}%` }}
          ></div>
        </div>
      </header>
      
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside 
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="bg-white border-r border-gray-200 flex flex-col w-80"
            >
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-800">Course Content</h2>
                  <div className="text-sm text-blue-600 font-medium">
                    {progress.percentage}% Complete
                  </div>
                </div>
                <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-2 bg-blue-600 rounded-full transition-all duration-300" 
                    style={{ width: `${progress.percentage}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="overflow-y-auto flex-1">
                {course.courseContent && course.courseContent.map((chapter, chapterIndex) => (
                  <div key={`chapter-${chapterIndex}`} className="border-b border-gray-200">
                    <div className="p-4 bg-gray-50">
                      <h3 className="font-medium text-gray-900">
                        Module {chapterIndex + 1}: {chapter.chapterTitle}
                      </h3>
                    </div>
                    
                    <div className="divide-y divide-gray-100">
                      {chapter.chapterContent && chapter.chapterContent.map((lecture, lectureIndex) => {
                        const isActive = activeChapter === chapterIndex && activeLecture === lectureIndex;
                        const isCompleted = isLectureCompleted(lecture.lectureId);
                        
                        return (
                          <button
                            key={`lecture-${lecture.lectureId}`}
                            className={`w-full text-left p-4 flex items-start space-x-3 hover:bg-gray-50 transition-colors ${
                              isActive ? 'bg-blue-50' : ''
                            }`}
                            onClick={() => navigateToLecture(chapterIndex, lectureIndex)}
                          >
                            <div className="flex-shrink-0 mt-0.5">
                              {isCompleted ? (
                                <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                </div>
                              ) : (
                                <div className="w-5 h-5 rounded-full border border-gray-300 flex items-center justify-center">
                                  {isActive ? (
                                    <div className="w-2.5 h-2.5 rounded-full bg-blue-600"></div>
                                  ) : null}
                                </div>
                              )}
                            </div>
                            <div className="flex-1">
                              <p className={`text-sm ${isActive ? 'font-medium text-blue-600' : 'text-gray-700'}`}>
                                {lecture.lectureTitle}
                              </p>
                              <div className="flex items-center mt-1 text-xs text-gray-500">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                </svg>
                                {lecture.duration || '10:00'}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
        
        {/* Main Content */}
        <main className="flex-1 flex flex-col overflow-hidden bg-gray-900">
          <div className="flex-1 flex">
            {/* Video Player Area */}
            <div className={`flex-1 flex flex-col ${showNotes ? 'lg:w-2/3' : 'w-full'}`}>
              <div className="relative w-full h-0 pb-[56.25%] bg-black">
                {currentLecture?.lectureUrl ? (
                  isYouTubeUrl(currentLecture.lectureUrl) ? (
                    <YouTubeEmbed 
                      videoId={getYouTubeVideoId(currentLecture.lectureUrl)} 
                      onEnded={handleVideoEnded}
                    />
                  ) : (
                    <video
                      ref={videoRef}
                      src={currentLecture.lectureUrl}
                      className="absolute top-0 left-0 w-full h-full"
                      controls
                      autoPlay
                      onEnded={handleVideoEnded}
                    />
                  )
                ) : currentLecture?.contentType === 'text' ? (
                  <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center bg-gray-800">
                    <div className="text-center text-white">
                      <p className="text-lg mb-2">This lecture contains text content only.</p>
                    </div>
                  </div>
                ) : (
                  <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center bg-gray-800">
                    <div className="text-center text-white">
                      <p className="text-lg mb-2">No video available for this lecture.</p>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Content area */}
              <div className="p-6 bg-white flex-1 overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {currentLecture?.lectureTitle || 'No Lecture Selected'}
                  </h2>
                  
                  <button
                    onClick={() => {
                      if (currentLecture && !isLectureCompleted(currentLecture.lectureId)) {
                        markLectureComplete(currentLecture.lectureId);
                      }
                    }}
                    disabled={!currentLecture || isLectureCompleted(currentLecture.lectureId)}
                    className={`px-4 py-2 rounded-md ${
                      !currentLecture || isLectureCompleted(currentLecture.lectureId)
                        ? 'bg-green-100 text-green-600 cursor-default'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {!currentLecture ? 'Select a Lecture' : 
                      isLectureCompleted(currentLecture.lectureId) ? 'Completed' : 'Mark as Complete'}
                  </button>
                </div>
                
                <div className="prose max-w-none">
                  <div dangerouslySetInnerHTML={{ 
                    __html: currentLecture?.content || 'No content available for this lecture.' 
                  }} />
                </div>
                
                {/* Lecture Navigation */}
                <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
                  <button
                    onClick={() => {
                      if (activeLecture > 0) {
                        navigateToLecture(activeChapter, activeLecture - 1);
                      } else if (activeChapter > 0) {
                        const prevChapter = course.courseContent[activeChapter - 1];
                        navigateToLecture(
                          activeChapter - 1, 
                          prevChapter.chapterContent.length - 1
                        );
                      }
                    }}
                    disabled={activeChapter === 0 && activeLecture === 0}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-md ${
                      activeChapter === 0 && activeLecture === 0
                        ? 'text-gray-400 cursor-default'
                        : 'text-blue-600 hover:bg-blue-50'
                    }`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    <span>Previous Lecture</span>
                  </button>
                  
                  <button
                    onClick={() => {
                      const currentChapter = course.courseContent[activeChapter];
                      if (activeLecture < currentChapter.chapterContent.length - 1) {
                        navigateToLecture(activeChapter, activeLecture + 1);
                      } else if (activeChapter < course.courseContent.length - 1) {
                        navigateToLecture(activeChapter + 1, 0);
                      }
                    }}
                    disabled={
                      activeChapter === course.courseContent.length - 1 && 
                      activeLecture === course.courseContent[activeChapter].chapterContent.length - 1
                    }
                    className={`flex items-center space-x-2 px-4 py-2 rounded-md ${
                      activeChapter === course.courseContent.length - 1 && 
                      activeLecture === course.courseContent[activeChapter].chapterContent.length - 1
                        ? 'text-gray-400 cursor-default'
                        : 'text-blue-600 hover:bg-blue-50'
                    }`}
                  >
                    <span>Next Lecture</span>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
            
            {/* Notes Area */}
            <AnimatePresence>
              {showNotes && (
                <motion.div 
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 320, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  className="w-80 border-l border-gray-200 bg-white flex flex-col"
                >
                  <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                    <h3 className="font-medium text-gray-900">Your Notes</h3>
                    <button
                      onClick={() => setShowNotes(false)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  
                  <div className="p-4 flex-1 overflow-y-auto">
                    <textarea
                      value={notes}
                      onChange={handleNotesChange}
                      className="w-full h-full min-h-[300px] border border-gray-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Take notes here... They'll be saved automatically."
                    ></textarea>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
} 