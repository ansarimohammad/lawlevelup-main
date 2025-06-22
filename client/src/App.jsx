import React, { useContext } from 'react'
import { AppContext } from './context/AppContext'
import { Routes, Route, useLocation, useMatch, Navigate } from 'react-router-dom'
import { useUser } from "@clerk/clerk-react"
import Navbar from './components/student/Navbar'
import Home from './pages/student/Home'
import CourseDetails from './pages/student/CourseDetails'
import CoursesList from './pages/student/CoursesList'
import Dashboard from './pages/educator/Dashboard'
import AddCourse from './pages/educator/AddCourse'
import MyCourses from './pages/educator/MyCourses'
import StudentsEnrolled from './pages/educator/StudentsEnrolled'
import Educator from './pages/educator/Educator'
import AdminDashboard from './pages/admin/Dashboard'
import AdminUsers from './pages/admin/Users'
import 'quill/dist/quill.snow.css'
import 'react-toastify/dist/ReactToastify.css';
import { ToastContainer } from 'react-toastify'
import Player from './pages/student/Player'
import MyEnrollments from './pages/student/MyEnrollments'
import Loading from './components/student/Loading'
import RoleChecker from './components/RoleChecker'
import Contact from './pages/student/Contact'

const App = () => {



  // Make sure this runs after React Router is initialized
window.navigateTo = function (path) {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
};




  const { user } = useUser();
  const { getToken } = useContext(AppContext);
  const isEducatorRoute = useMatch('/educator/*');
  const isAdminRoute = useMatch('/admin/*');
  // Protect admin routes
  const ProtectedAdminRoute = ({ children }) => {
    const { isLoaded, isSignedIn } = useUser();

    if (!isLoaded) {
      return <Loading />;
    }

    if (!isSignedIn) {
      return <Navigate to="/" />;
    }

    const userRole = user?.publicMetadata?.role;
    console.log('User Role:', userRole);

    if (userRole !== 'admin') {
      return <Navigate to="/" />;
    }

    return children;
  };
  return (
    <div className="text-default min-h-screen bg-white">
      <ToastContainer />
      {/* <RoleChecker /> */}
      {/* Render Student Navbar only if not on educator or admin routes */}
      {!isEducatorRoute && !isAdminRoute && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/course/:id" element={<CourseDetails />} />
        <Route path="/course-list" element={<CoursesList />} />
        <Route path="/course-list/:input" element={<CoursesList />} />
        <Route path="/my-enrollments" element={<MyEnrollments />} />
        <Route path="/player/:courseId" element={<Player />} />
        <Route path="/loading/:path" element={<Loading />} />
        <Route path="/contact" element={<Contact />} />
        
        {/* Admin Routes */}
        <Route path="/admin" element={
          <ProtectedAdminRoute>
            <AdminDashboard />
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedAdminRoute>
            <AdminUsers />
          </ProtectedAdminRoute>
        } />

        {/* Educator Routes */}
        <Route path='/educator' element={<Educator />}>
          <Route path='/educator' element={<Dashboard />} />
          <Route path='add-course' element={<AddCourse />} />
          <Route path='my-courses' element={<MyCourses />} />
          <Route path='student-enrolled' element={<StudentsEnrolled />} />
        </Route>
      </Routes>
    </div>
  )
}

export default App