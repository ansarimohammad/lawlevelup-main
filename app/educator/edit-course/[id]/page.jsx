'use client';

import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';

export default function EditCoursePage({ params }) {
  const courseId = React.use(params).id;
  const { getToken } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  
  // Form state
  const [courseData, setCourseData] = useState({
    title: '',
    description: '',
    price: '',
    category: 'law',
    level: 'beginner',
    isPublished: false,
    discount: 0
  });
  
  // Content state
  const [chapters, setChapters] = useState([]);
  
  // File inputs
  const thumbnailInputRef = useRef(null);

  // Fetch course data
  useEffect(() => {
    const fetchCourseData = async () => {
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
        
        if (!data || !data.course) {
          throw new Error('No course data available');
        }
        
        const course = data.course;
        
        // Set course data
        setCourseData({
          title: course.courseTitle || '',
          description: course.courseDescription || '',
          price: course.coursePrice || '',
          category: course.courseCategory || 'law',
          level: course.courseLevel || 'beginner',
          isPublished: course.isPublished || false,
          discount: course.discount || 0
        });
        
        // Set thumbnail preview if exists
        if (course.courseThumbnail) {
          setThumbnailPreview(course.courseThumbnail);
        }
        
        // Process course content
        if (course.courseContent && course.courseContent.length > 0) {
          // Map the course content to the format expected by the form
          const formattedChapters = course.courseContent.map(chapter => ({
            id: chapter.chapterId || crypto.randomUUID(),
            title: chapter.chapterTitle || '',
            order: chapter.chapterOrder || 1,
            content: chapter.chapterContent && chapter.chapterContent.length > 0 
              ? chapter.chapterContent.map(lecture => ({
                id: lecture.lectureId || crypto.randomUUID(),
                title: lecture.lectureTitle || '',
                type: lecture.lectureType || 'video',
                url: lecture.lectureUrl || '',
                content: lecture.lectureContent || '',
                duration: lecture.lectureDuration || '',
                isPreview: lecture.isPreviewFree || false,
                order: lecture.lectureOrder || 1
              }))
              : [{
                id: crypto.randomUUID(),
                title: '',
                type: 'video',
                url: '',
                content: '',
                duration: '',
                isPreview: false,
                order: 1
              }]
          }));
          
          setChapters(formattedChapters);
        } else {
          // Set default chapter if no content
          setChapters([{
            id: crypto.randomUUID(),
            title: '',
            order: 1,
            content: [{
              id: crypto.randomUUID(),
              title: '',
              type: 'video',
              url: '',
              content: '',
              duration: '',
              isPreview: false,
              order: 1
            }]
          }]);
        }
      } catch (err) {
        console.error('Error fetching course data:', err);
        setError(err.message || 'Failed to load course data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    if (courseId) {
      fetchCourseData();
    }
  }, [getToken, courseId]);
  
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCourseData({
      ...courseData,
      [name]: type === 'checkbox' ? checked : value
    });
  };
  
  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };
  
  // Chapter management
  const addChapter = () => {
    setChapters([
      ...chapters,
      {
        id: crypto.randomUUID(),
        title: '',
        order: chapters.length + 1,
        content: [
          {
            id: crypto.randomUUID(),
            title: '',
            type: 'video',
            url: '',
            content: '',
            duration: '',
            isPreview: false,
            order: 1
          }
        ]
      }
    ]);
  };
  
  const updateChapter = (chapterId, field, value) => {
    setChapters(chapters.map(chapter => 
      chapter.id === chapterId ? { ...chapter, [field]: value } : chapter
    ));
  };
  
  const removeChapter = (chapterId) => {
    if (chapters.length === 1) {
      return; // Don't remove the last chapter
    }
    setChapters(chapters.filter(chapter => chapter.id !== chapterId));
  };
  
  // Lecture management
  const addLecture = (chapterId) => {
    setChapters(chapters.map(chapter => {
      if (chapter.id === chapterId) {
        return {
          ...chapter,
          content: [
            ...chapter.content,
            {
              id: crypto.randomUUID(),
              title: '',
              type: 'video',
              url: '',
              content: '',
              duration: '',
              isPreview: false,
              order: chapter.content.length + 1
            }
          ]
        };
      }
      return chapter;
    }));
  };
  
  const updateLecture = (chapterId, lectureId, field, value) => {
    setChapters(chapters.map(chapter => {
      if (chapter.id === chapterId) {
        return {
          ...chapter,
          content: chapter.content.map(lecture => 
            lecture.id === lectureId ? { ...lecture, [field]: value } : lecture
          )
        };
      }
      return chapter;
    }));
  };
  
  const removeLecture = (chapterId, lectureId) => {
    setChapters(chapters.map(chapter => {
      if (chapter.id === chapterId) {
        if (chapter.content.length === 1) {
          return chapter; // Don't remove the last lecture
        }
        return {
          ...chapter,
          content: chapter.content.filter(lecture => lecture.id !== lectureId)
        };
      }
      return chapter;
    }));
  };
  
  // Form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSubmitting(true);
      setError(null);
      setSuccess(false);
      
      // Basic validation
      if (!courseData.title || !courseData.description || !courseData.price) {
        throw new Error('Please fill in all required fields');
      }
      
      // Validate chapters and content
      const validChapters = chapters.every(chapter => 
        chapter.title && chapter.content.every(lecture => 
          lecture.title && (lecture.type === 'text' || lecture.url)
        )
      );
      
      if (!validChapters) {
        throw new Error('Please fill in all chapter and lecture details');
      }
      
      // Get authentication token
      const token = await getToken();
      
      // Prepare form data
      const formData = new FormData();
      formData.append('title', courseData.title);
      formData.append('description', courseData.description);
      formData.append('price', parseFloat(courseData.price));
      formData.append('category', courseData.category);
      formData.append('level', courseData.level);
      formData.append('isPublished', courseData.isPublished.toString());
      formData.append('discount', courseData.discount.toString());
      
      // Add thumbnail if selected
      if (thumbnailInputRef.current?.files[0]) {
        formData.append('thumbnail', thumbnailInputRef.current.files[0]);
      }
      
      // Prepare and add course content
      const courseContent = chapters.map((chapter, chapterIndex) => ({
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        chapterOrder: chapterIndex + 1,
        chapterContent: chapter.content.map((lecture, lectureIndex) => ({
          lectureId: lecture.id,
          lectureTitle: lecture.title,
          lectureType: lecture.type,
          lectureUrl: lecture.url,
          lectureContent: lecture.content,
          lectureDuration: lecture.duration,
          isPreviewFree: lecture.isPreview,
          lectureOrder: lectureIndex + 1
        }))
      }));
      
      formData.append('content', JSON.stringify(courseContent));
      
      // Send update request
      const response = await fetch(`/api/educator/courses/${courseId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update course');
      }
      
      // Show success message
      setSuccess(true);
      
      // Navigate to course details after a short delay
      setTimeout(() => {
        router.push(`/educator/course-details/${courseId}`);
      }, 1500);
      
    } catch (err) {
      console.error('Error updating course:', err);
      setError(err.message || 'Failed to update course. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error && !courseData.title) {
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

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link href="/educator/my-courses" className="text-blue-600 hover:text-blue-800 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to My Courses
        </Link>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Edit Course</h1>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6">
            {error}
          </div>
        )}
        
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md mb-6">
            Course updated successfully! Redirecting...
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Course Details</h2>
              
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                    Course Title *
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={courseData.title}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                    Course Description *
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={courseData.description}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
                      Price (INR) *
                    </label>
                    <input
                      type="number"
                      id="price"
                      name="price"
                      value={courseData.price}
                      onChange={handleInputChange}
                      min="0"
                      step="1"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="discount" className="block text-sm font-medium text-gray-700 mb-1">
                      Discount (%)
                    </label>
                    <input
                      type="number"
                      id="discount"
                      name="discount"
                      value={courseData.discount}
                      onChange={handleInputChange}
                      min="0"
                      max="100"
                      step="1"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                      Category
                    </label>
                    <select
                      id="category"
                      name="category"
                      value={courseData.category}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="law">Law</option>
                      <option value="constitution">Constitutional Law</option>
                      <option value="criminal">Criminal Law</option>
                      <option value="civil">Civil Law</option>
                      <option value="corporate">Corporate Law</option>
                      <option value="intellectual">Intellectual Property</option>
                      <option value="international">International Law</option>
                      <option value="environmental">Environmental Law</option>
                      <option value="tax">Tax Law</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  
                  <div>
                    <label htmlFor="level" className="block text-sm font-medium text-gray-700 mb-1">
                      Level
                    </label>
                    <select
                      id="level"
                      name="level"
                      value={courseData.level}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                      <option value="all">All Levels</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Course Thumbnail
                  </label>
                  
                  <div className="flex items-center space-x-6">
                    <div className="w-32 h-32 relative border border-gray-200 rounded-md overflow-hidden">
                      {thumbnailPreview ? (
                        <Image
                          src={thumbnailPreview}
                          alt="Course thumbnail preview"
                          layout="fill"
                          objectFit="cover"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-gray-100 flex items-center justify-center">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}
                    </div>
                    
                    <div>
                      <label className="inline-block px-4 py-2 bg-blue-600 text-white rounded-md cursor-pointer hover:bg-blue-700">
                        <span>Upload Image</span>
                        <input
                          type="file"
                          ref={thumbnailInputRef}
                          onChange={handleThumbnailChange}
                          accept="image/*"
                          className="hidden"
                        />
                      </label>
                      <p className="text-xs text-gray-500 mt-2">
                        Recommended: 1280x720 pixels, JPEG or PNG
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isPublished"
                    name="isPublished"
                    checked={courseData.isPublished}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="isPublished" className="ml-2 text-sm text-gray-700">
                    Publish course (make it available to students)
                  </label>
                </div>
              </div>
            </div>
            
            <hr className="border-gray-200" />
            
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">Course Content</h2>
                <button
                  type="button"
                  onClick={addChapter}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Add Chapter
                </button>
              </div>
              
              {chapters.map((chapter, chapterIndex) => (
                <div key={chapter.id} className="mb-8 last:mb-0">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                      <span className="w-6 h-6 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center font-medium text-sm mr-2">
                        {chapterIndex + 1}
                      </span>
                      <input
                        type="text"
                        value={chapter.title}
                        onChange={(e) => updateChapter(chapter.id, 'title', e.target.value)}
                        placeholder="Chapter Title"
                        className="border-b border-gray-300 focus:border-blue-500 focus:outline-none py-1 font-medium"
                        required
                      />
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => removeChapter(chapter.id)}
                      className="text-red-600 hover:text-red-800"
                      disabled={chapters.length === 1}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                  
                  <div className="ml-8 space-y-4">
                    {chapter.content.map((lecture, lectureIndex) => (
                      <div key={lecture.id} className="border border-gray-200 rounded-md p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center">
                            <span className="w-5 h-5 bg-gray-100 text-gray-700 rounded-full flex items-center justify-center font-medium text-xs mr-2">
                              {lectureIndex + 1}
                            </span>
                            <input
                              type="text"
                              value={lecture.title}
                              onChange={(e) => updateLecture(chapter.id, lecture.id, 'title', e.target.value)}
                              placeholder="Lecture Title"
                              className="border-b border-gray-300 focus:border-blue-500 focus:outline-none py-1"
                              required
                            />
                          </div>
                          
                          <button
                            type="button"
                            onClick={() => removeLecture(chapter.id, lecture.id)}
                            className="text-red-600 hover:text-red-800"
                            disabled={chapter.content.length === 1}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                        
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Content Type
                              </label>
                              <select
                                value={lecture.type}
                                onChange={(e) => updateLecture(chapter.id, lecture.id, 'type', e.target.value)}
                                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                              >
                                <option value="video">Video</option>
                                <option value="text">Text Content</option>
                              </select>
                            </div>
                            
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Duration (minutes)
                              </label>
                              <input
                                type="text"
                                value={lecture.duration}
                                onChange={(e) => updateLecture(chapter.id, lecture.id, 'duration', e.target.value)}
                                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="e.g. 15"
                              />
                            </div>
                          </div>
                          
                          {lecture.type === 'video' ? (
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Video URL (YouTube, Vimeo, etc.)
                              </label>
                              <input
                                type="url"
                                value={lecture.url}
                                onChange={(e) => updateLecture(chapter.id, lecture.id, 'url', e.target.value)}
                                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="e.g. https://www.youtube.com/watch?v=..."
                                required={lecture.type === 'video'}
                              />
                            </div>
                          ) : (
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Text Content
                              </label>
                              <textarea
                                value={lecture.content}
                                onChange={(e) => updateLecture(chapter.id, lecture.id, 'content', e.target.value)}
                                rows={4}
                                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Enter lecture content here..."
                                required={lecture.type === 'text'}
                              />
                            </div>
                          )}
                          
                          <div className="flex items-center">
                            <input
                              type="checkbox"
                              checked={lecture.isPreview}
                              onChange={(e) => updateLecture(chapter.id, lecture.id, 'isPreview', e.target.checked)}
                              className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <label className="ml-2 text-xs text-gray-700">
                              Make this lecture available as a free preview
                            </label>
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    <button
                      type="button"
                      onClick={() => addLecture(chapter.id)}
                      className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Add Lecture
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="mt-8 flex justify-end space-x-3">
            <Link
              href="/educator/my-courses"
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className={`px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 ${
                submitting ? 'opacity-70 cursor-not-allowed' : ''
              }`}
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="inline-block h-4 w-4 mr-2 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                  Updating...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 