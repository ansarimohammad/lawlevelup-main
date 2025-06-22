import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import Loading from '../../components/student/Loading';

const MyCourses = () => {
  const { backendUrl, isEducator, currency, getToken } = useContext(AppContext);
  const [courses, setCourses] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  const fetchEducatorCourses = async () => {
    try {
      const token = await getToken();
      const { data } = await axios.get(`${backendUrl}/api/educator/courses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      data.success && setCourses(data.courses);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleDelete = async (courseId) => {
    if (!window.confirm("Are you sure to delete this course?")) return;
    try {
      const token = await getToken();
      const { data } = await axios.delete(`${backendUrl}/api/educator/courses/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success(data.message);
      fetchEducatorCourses();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setIsEditModalOpen(true);
  };  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const token = await getToken();
      const formData = new FormData();
      
      // Append course data
      formData.append('courseData', JSON.stringify({
        courseTitle: editingCourse.courseTitle,
        coursePrice: editingCourse.coursePrice,
        discount: editingCourse.discount
      }));
      
      // Append thumbnail if a new one was selected
      if (editingCourse.thumbnailFile) {
        formData.append('image', editingCourse.thumbnailFile);
      }
      
      const { data } = await axios.put(
        `${backendUrl}/api/educator/courses/${editingCourse._id}`,
        formData,
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          },
        }
      );
      if (data.success) {
        toast.success('Course updated successfully');
        setIsEditModalOpen(false);
        fetchEducatorCourses();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  useEffect(() => {
    if (isEducator) fetchEducatorCourses();
  }, [isEducator]);

  return courses ? (
    <div className="h-screen flex flex-col items-start justify-between md:p-8 p-4">
      <div className='w-full'>
        <h2 className="pb-4 text-lg font-medium">My Courses</h2>
        <div className="flex flex-col items-center max-w-4xl w-full overflow-hidden rounded-md bg-white border border-gray-500/20">
          {/* Responsive Table: Table on md+, Cards on mobile */}
          <div className="hidden md:block w-full overflow-x-auto">
            <table className="w-full min-w-[600px] table-auto">
              <thead className="text-gray-900 border-b border-gray-500/20 text-sm">
                <tr>
                  <th className="px-4 py-3">Course</th>
                  <th className="px-4 py-3">Earnings</th>
                  <th className="px-4 py-3">Students</th>
                  <th className="px-4 py-3">Published On</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm text-gray-700">
                {courses.map((course) => (
                  <tr key={course._id} className="border-b">
                    <td className="px-4 py-3 flex items-center space-x-3 min-w-[180px]">
                      <img src={course.courseThumbnail} alt="" className="w-16" />
                      <span className="truncate max-w-[120px]">{course.courseTitle}</span>
                    </td>
                    <td className="px-4 py-3 min-w-[100px]">
                      {currency} {Math.floor(course.enrolledStudents.length * (course.coursePrice - course.discount * course.coursePrice / 100))}
                    </td>
                    <td className="px-4 py-3 min-w-[80px]">{course.enrolledStudents.length}</td>
                    <td className="px-4 py-3 min-w-[120px]">{new Date(course.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3 space-x-2 min-w-[120px]">
                      <button onClick={() => handleEdit(course)} className="text-blue-600 hover:text-blue-800">Edit</button>
                      <button onClick={() => handleDelete(course._id)} className="text-red-600 hover:text-red-800">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Card view for mobile */}
          <div className="md:hidden w-full space-y-4 p-2">
            {courses.map((course) => (
              <div key={course._id} className="border rounded-lg p-4 flex flex-col gap-2 shadow-sm">
                <div className="flex items-center gap-3">
                  <img src={course.courseThumbnail} alt="" className="w-16 h-12 object-cover rounded" />
                  <span className="font-semibold text-gray-800 truncate">{course.courseTitle}</span>
                </div>
                <div className="flex flex-wrap gap-4 text-sm text-gray-700 mt-2">
                  <div><span className="font-medium">Earnings:</span> {currency} {Math.floor(course.enrolledStudents.length * (course.coursePrice - course.discount * course.coursePrice / 100))}</div>
                  <div><span className="font-medium">Students:</span> {course.enrolledStudents.length}</div>
                  <div><span className="font-medium">Published:</span> {new Date(course.createdAt).toLocaleDateString()}</div>
                </div>
                <div className="flex gap-2 mt-2">
                  <button onClick={() => handleEdit(course)} className="text-blue-600 hover:text-blue-800">Edit</button>
                  <button onClick={() => handleDelete(course._id)} className="text-red-600 hover:text-red-800">Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {isEditModalOpen && editingCourse && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full">
            <h3 className="text-xl font-medium mb-4">Edit Course</h3>
            <form onSubmit={handleSaveEdit} className="space-y-4">              <div>
                <label className="block text-sm font-medium mb-1">Thumbnail</label>
                <div className="flex items-center gap-4 mb-4">
                  <img src={editingCourse.courseThumbnail} alt="thumbnail" className="w-24 h-16 object-cover rounded" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setEditingCourse({
                      ...editingCourse,
                      thumbnailFile: e.target.files[0]
                    })}
                    className="w-full p-2 border rounded"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Course Title</label>
                <input
                  type="text"
                  value={editingCourse.courseTitle}
                  onChange={(e) => setEditingCourse({...editingCourse, courseTitle: e.target.value})}
                  className="w-full p-2 border rounded"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Price ({currency})</label>
                <input
                  type="number"
                  value={editingCourse.coursePrice}
                  onChange={(e) => setEditingCourse({...editingCourse, coursePrice: e.target.value})}
                  className="w-full p-2 border rounded"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Discount (%)</label>
                <input
                  type="number"
                  value={editingCourse.discount}
                  onChange={(e) => setEditingCourse({...editingCourse, discount: e.target.value})}
                  className="w-full p-2 border rounded"
                  min="0"
                  max="100"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-4">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  ) : <Loading />;
};

export default MyCourses;
