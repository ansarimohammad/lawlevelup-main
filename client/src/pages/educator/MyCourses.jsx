import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import Loading from '../../components/student/Loading';

const MyCourses = () => {
  const { backendUrl, isEducator, currency, getToken } = useContext(AppContext);
  const [courses, setCourses] = useState(null);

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


  useEffect(() => {
    if (isEducator) fetchEducatorCourses();
  }, [isEducator]);

  return courses ? (
    <div className="h-screen flex flex-col items-start justify-between md:p-8 p-4">
      <div className='w-full'>
        <h2 className="pb-4 text-lg font-medium">My Courses</h2>
        <div className="flex flex-col items-center max-w-4xl w-full overflow-hidden rounded-md bg-white border border-gray-500/20">
          <table className="w-full table-auto">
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
                  <td className="px-4 py-3 flex items-center space-x-3">
                    <img src={course.courseThumbnail} alt="" className="w-16" />
                    <span>{course.courseTitle}</span>
                  </td>
                  <td className="px-4 py-3">
                    {currency} {Math.floor(course.enrolledStudents.length * (course.coursePrice - course.discount * course.coursePrice / 100))}
                  </td>
                  <td className="px-4 py-3">{course.enrolledStudents.length}</td>
                  <td className="px-4 py-3">{new Date(course.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    {/* Add edit modal here */}
                    <button onClick={() => handleDelete(course._id)} className="text-red-600">Delete</button>
                    {/* <button className="ml-4 text-blue-600" onClick={() =>  handleEdit(course._id) }>Edit</button> */}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  ) : <Loading />;
};

export default MyCourses;
