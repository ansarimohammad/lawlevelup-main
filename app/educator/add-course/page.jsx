'use client';

import { useState, useRef } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';

export default function AddCoursePage() {
  const { getToken } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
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
    isPublished: false
  });
  
  // Content state
  const [chapters, setChapters] = useState([
    {
      id: crypto.randomUUID(),
      title: '',
      order: 1,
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
  
  // File inputs
  const thumbnailInputRef = useRef(null);
  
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
      setLoading(true);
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
      
      // Add thumbnail if selected
      if (thumbnailInputRef.current?.files[0]) {
        formData.append('thumbnail', thumbnailInputRef.current.files[0]);
      }
      
      // Add chapters and content
      formData.append('content', JSON.stringify(chapters));
      
      // Console log for debugging
      console.log('Submitting course data:', {
        title: courseData.title,
        description: courseData.description.substring(0, 50) + '...',
        price: courseData.price,
        isPublished: courseData.isPublished,
        chaptersCount: chapters.length
      });
      
      // Submit the form
      const response = await fetch('/api/educator/courses', {
        method: 'POST',
        body: formData // No need to specify Content-Type, browser sets it automatically with boundary
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('API error response:', errorData);
        throw new Error(errorData.error || 'Failed to create course');
      }
      
      const data = await response.json();
      console.log('Course created successfully:', data);
      setSuccess(true);
      
      // Redirect to the course page after a short delay
      setTimeout(() => {
        router.push(`/educator/my-courses`);
      }, 2000);
    } catch (err) {
      console.error('Error creating course:', err);
      setError(err.message || 'Failed to create course. Please try again later.');
    } finally {
      setLoading(false);
    }
  };
  
  // For now, let's simulate success for demonstration
  const handleDemoSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      
      // Redirect after delay
      setTimeout(() => {
        router.push('/educator/my-courses');
      }, 2000);
    }, 1500);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Create New Course</h1>
        <p className="text-gray-600 mt-2">
          Fill in the details below to create a new course. All fields marked with * are required.
        </p>
      </div>
      
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6">
          <div className="flex">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{error}</span>
          </div>
        </div>
      )}
      
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md mb-6">
          <div className="flex">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>Course created successfully! Redirecting...</span>
          </div>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Details */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Basic Details</h2>
          
          <div className="grid grid-cols-1 gap-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-800 mb-1">
                Course Title *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={courseData.title}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                placeholder="e.g. Criminal Law & Procedure"
                style={{ '::placeholder': { color: '#9CA3AF' } }}
              />
            </div>
            
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-800 mb-1">
                Course Description *
              </label>
              <textarea
                id="description"
                name="description"
                value={courseData.description}
                onChange={handleInputChange}
                required
                rows="4"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                placeholder="Provide a detailed description of your course..."
                style={{ '::placeholder': { color: '#9CA3AF' } }}
              ></textarea>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label htmlFor="price" className="block text-sm font-medium text-gray-800 mb-1">
                  Price (INR) *
                </label>
                <input
                  type="number"
                  id="price"
                  name="price"
                  value={courseData.price}
                  onChange={handleInputChange}
                  required
                  min="0"
                  step="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                  placeholder="e.g. 799"
                  style={{ '::placeholder': { color: '#9CA3AF' } }}
                />
              </div>
              
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-800 mb-1">
                  Category *
                </label>
                <select
                  id="category"
                  name="category"
                  value={courseData.category}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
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
                <label htmlFor="level" className="block text-sm font-medium text-gray-800 mb-1">
                  Level *
                </label>
                <select
                  id="level"
                  name="level"
                  value={courseData.level}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                  <option value="all">All Levels</option>
                </select>
              </div>
            </div>
            
            <div>
              <label htmlFor="thumbnail" className="block text-sm font-medium text-gray-800 mb-1">
                Course Thumbnail
              </label>
              <div className="flex items-center space-x-6">
                <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center overflow-hidden relative">
                  {thumbnailPreview ? (
                    <Image
                      src={thumbnailPreview}
                      alt="Thumbnail preview"
                      className="object-cover"
                      fill
                    />
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  )}
                </div>
                <div>
                  <input
                    type="file"
                    id="thumbnail"
                    name="thumbnail"
                    accept="image/*"
                    ref={thumbnailInputRef}
                    onChange={handleThumbnailChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => thumbnailInputRef.current.click()}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    {thumbnailPreview ? 'Change Thumbnail' : 'Upload Thumbnail'}
                  </button>
                  <p className="text-xs text-gray-500 mt-1">
                    Recommended size: 1280x720px (16:9 aspect ratio)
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
              <label htmlFor="isPublished" className="ml-2 block text-sm text-gray-800">
                Publish immediately (otherwise save as draft)
              </label>
            </div>
          </div>
        </div>
        
        {/* Course Content */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Course Content</h2>
            <button
              type="button"
              onClick={addChapter}
              className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-blue-700 bg-white hover:bg-blue-50"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Chapter
            </button>
          </div>
          
          <div className="space-y-6">
            {chapters.map((chapter, chapterIndex) => (
              <div key={chapter.id} className="border border-gray-200 rounded-md p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <span className="w-6 h-6 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center font-medium text-sm mr-2">
                      {chapterIndex + 1}
                    </span>
                    <input
                      type="text"
                      value={chapter.title}
                      onChange={(e) => updateChapter(chapter.id, 'title', e.target.value)}
                      placeholder="Chapter Title"
                      className="border-b border-gray-300 focus:border-blue-500 focus:outline-none py-1 font-medium text-gray-900"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeChapter(chapter.id)}
                    className="text-gray-400 hover:text-red-500"
                    disabled={chapters.length === 1}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
                
                <div className="space-y-4 pl-8">
                  {chapter.content.map((lecture, lectureIndex) => (
                    <div key={lecture.id} className="border-l-2 border-gray-200 pl-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                          <span className="w-5 h-5 bg-gray-100 text-gray-700 rounded-full flex items-center justify-center font-medium text-xs mr-2">
                            {lectureIndex + 1}
                          </span>
                          <input
                            type="text"
                            value={lecture.title}
                            onChange={(e) => updateLecture(chapter.id, lecture.id, 'title', e.target.value)}
                            placeholder="Lecture Title"
                            className="border-b border-gray-300 focus:border-blue-500 focus:outline-none py-1 text-gray-900"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => removeLecture(chapter.id, lecture.id)}
                          className="text-gray-400 hover:text-red-500"
                          disabled={chapter.content.length === 1}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Content Type
                          </label>
                          <select
                            value={lecture.type}
                            onChange={(e) => updateLecture(chapter.id, lecture.id, 'type', e.target.value)}
                            className="w-full px-3 py-1.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent text-gray-900"
                          >
                            <option value="video">Video</option>
                            <option value="text">Text</option>
                          </select>
                        </div>
                        
                        {lecture.type === 'video' && (
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Video URL (YouTube or direct link)
                            </label>
                            <input
                              type="text"
                              value={lecture.url}
                              onChange={(e) => updateLecture(chapter.id, lecture.id, 'url', e.target.value)}
                              placeholder="https://..."
                              className="w-full px-3 py-1.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent text-gray-900"
                            />
                          </div>
                        )}
                        
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Duration (minutes)
                          </label>
                          <input
                            type="number"
                            value={lecture.duration}
                            onChange={(e) => updateLecture(chapter.id, lecture.id, 'duration', e.target.value)}
                            placeholder="e.g. 10"
                            min="1"
                            className="w-full px-3 py-1.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent text-gray-900"
                          />
                        </div>
                        
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            id={`preview-${lecture.id}`}
                            checked={lecture.isPreview}
                            onChange={(e) => updateLecture(chapter.id, lecture.id, 'isPreview', e.target.checked)}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <label htmlFor={`preview-${lecture.id}`} className="ml-2 block text-sm text-gray-800">
                            Available as free preview
                          </label>
                        </div>
                      </div>
                      
                      {lecture.type === 'text' && (
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Content
                          </label>
                          <textarea
                            value={lecture.content}
                            onChange={(e) => updateLecture(chapter.id, lecture.id, 'content', e.target.value)}
                            rows="3"
                            className="w-full px-3 py-1.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent text-gray-900"
                            placeholder="Enter lecture content here..."
                          ></textarea>
                        </div>
                      )}
                    </div>
                  ))}
                  
                  <button
                    type="button"
                    onClick={() => addLecture(chapter.id)}
                    className="inline-flex items-center px-2.5 py-1.5 border border-gray-300 text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add Lecture
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Submit Buttons */}
        <div className="flex justify-end space-x-3">
          <Link
            href="/educator/my-courses"
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading || success}
            className={`px-4 py-2 rounded-md text-white ${
              loading || success ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {loading ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creating...
              </span>
            ) : success ? (
              <span className="flex items-center">
                <svg className="-ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Created!
              </span>
            ) : (
              'Create Course'
            )}
          </button>
        </div>
      </form>
    </div>
  );
} 