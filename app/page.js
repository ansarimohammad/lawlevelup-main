import Link from 'next/link';
import Image from 'next/image';
import { connectToDatabase } from '@/lib/mongodb';
import Course from '@/models/Course';
import User from '@/models/User';
import CourseCard from '@/components/CourseCard';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';



async function getFeaturedCourses() {
  try {
    // Try to connect to the database
    await connectToDatabase();
    
    // Try to fetch courses from database
    try {
      const courses = await Course.find({ isPublished: true })
        .sort({ createdAt: -1 })
        .limit(6);
      
      // Get all educator IDs
      const educatorIds = courses.map(course => course.educator).filter(Boolean);
      
      // Fetch educator information
      const educators = await User.find({ 
        _id: { $in: educatorIds } 
      }).select('_id name imageUrl').lean();
      
      // Create a map of educator IDs to educator data
      const educatorMap = educators.reduce((acc, educator) => {
        acc[educator._id.toString()] = educator;
        return acc;
      }, {});
      
      // Add educator information to courses
      const coursesWithEducators = courses.map(course => {
        const courseObj = course.toObject();
        const educatorId = courseObj.educator?.toString();
        return {
          ...courseObj,
          educator: educatorMap[educatorId] || { name: 'Unknown Educator' }
        };
      });
      
      const coursesData = JSON.parse(JSON.stringify(coursesWithEducators));
      
      // If we have courses from the database, return them
      if (coursesData && coursesData.length > 0) {
        console.log('Fetched courses from database:', coursesData.length);
        return coursesData;
      } else {
        // Otherwise return mock data
        console.log('No courses found in database, using mock data');
        return mockCourses;
      }
    } catch (dbError) {
      console.error("Error fetching courses from database:", dbError);
      // Return mock data if database query fails
      return mockCourses;
    }
  } catch (connectionError) {
    console.error("Database connection error:", connectionError);
    // Return mock data if connection fails
    return mockCourses;
  }
}

export default async function Home() {
  const featuredCourses = await getFeaturedCourses();
  
  return (
    <main className="min-h-screen bg-white">
      <Navbar />
      
      {/* Hero Section - Modern Design */}
      <section className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-blue-800 pt-32 pb-16 md:pb-20 lg:pt-40 lg:pb-32">
        <div className="absolute inset-0 z-0 opacity-10">
          <svg className="absolute left-0 top-0 h-full w-full" viewBox="0 0 800 800">
            <path fill="none" stroke="white" strokeWidth="2" d="M769 229L1037 260.9M927 880L731 737 520 660 309 538 40 599 295 764 126.5 879.5 40 599-197 493 102 382-31 229 126.5 79.5-69-63" />
            <path fill="none" stroke="white" strokeWidth="2" d="M-31 229L237 261 390 382 603 493 308.5 537.5 101.5 381.5M370 905L295 764" />
            <path fill="none" stroke="white" strokeWidth="2" d="M520 660L578 842 731 737 840 599 603 493 520 660 295 764 309 538 390 382 539 269 769 229 577.5 41.5 370 105 295 -36 126.5 79.5 237 261 102 382 40 599 -69 737 127 880" />
          </svg>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="text-center md:text-left">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-6">
                <span className="block">Elevate Your</span>
                <span className="block text-white">Legal Career</span>
              </h1>
              <p className="text-lg md:text-xl text-white mb-8 max-w-xl font-medium">
                Access premium legal education content designed by industry experts to help you succeed in your legal career.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                <Link 
                  href="/courses" 
                  className="px-8 py-4 bg-white text-blue-700 font-semibold rounded-lg hover:bg-blue-50 transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  Browse Courses
                </Link>
                <Link 
                  href="/auth/sign-in" 
                  className="px-8 py-4 bg-blue-700 text-white font-semibold rounded-lg hover:bg-blue-600 transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  Get Started
                </Link>
              </div>
            </div>
            <div className="hidden md:block relative">
              <div className="absolute -top-16 -right-16 w-64 h-64 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
              <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
              <div className="relative">
                <Image
                  src="/assets/images/hero-image.png" 
                  alt="Law Education" 
                  width={600} 
                  height={400}
                  className="rounded-xl shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Stats Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-md">
              <p className="text-4xl font-bold text-blue-600 mb-2">5,000+</p>
              <p className="text-gray-700 font-medium">Students</p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-md">
              <p className="text-4xl font-bold text-blue-600 mb-2">200+</p>
              <p className="text-gray-700 font-medium">Courses</p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-md">
              <p className="text-4xl font-bold text-blue-600 mb-2">50+</p>
              <p className="text-gray-700 font-medium">Expert Instructors</p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-md">
              <p className="text-4xl font-bold text-blue-600 mb-2">98%</p>
              <p className="text-gray-700 font-medium">Satisfaction Rate</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Features Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Why Choose Law Level Up</h2>
            <div className="w-24 h-1 bg-blue-600 mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="bg-gray-50 p-8 rounded-xl shadow-md hover:shadow-lg transition-all duration-300">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mb-6 mx-auto">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3 text-center">Expert Instructors</h3>
              <p className="text-gray-700 text-center font-medium">Learn from experienced legal professionals with proven track records in their specialized fields.</p>
            </div>
            
            <div className="bg-gray-50 p-8 rounded-xl shadow-md hover:shadow-lg transition-all duration-300">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mb-6 mx-auto">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3 text-center">Comprehensive Curriculum</h3>
              <p className="text-gray-700 text-center font-medium">Access a wide range of courses covering various legal specialties and practice areas.</p>
            </div>
            
            <div className="bg-gray-50 p-8 rounded-xl shadow-md hover:shadow-lg transition-all duration-300">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mb-6 mx-auto">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3 text-center">Flexible Learning</h3>
              <p className="text-gray-700 text-center font-medium">Learn at your own pace with 24/7 access to course materials and lectures.</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Featured Courses Section */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Featured Courses</h2>
              <div className="w-24 h-1 bg-blue-600 mt-4"></div>
            </div>
            <Link 
              href="/courses" 
              className="mt-4 md:mt-0 text-blue-600 hover:text-blue-800 font-semibold flex items-center group"
            >
              View All Courses
              <svg className="w-5 h-5 ml-2 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredCourses.length > 0 ? (
              featuredCourses.map((course) => (
                <CourseCard key={course._id} course={course} />
              ))
            ) : (
              Array(3).fill().map((_, index) => (
                <div key={index} className="bg-white rounded-xl overflow-hidden shadow-md">
                  <div className="h-48 bg-gray-200 animate-pulse"></div>
                  <div className="p-6">
                    <div className="h-6 bg-gray-200 rounded-md animate-pulse mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded-md animate-pulse mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded-md animate-pulse mb-4 w-2/3"></div>
                    <div className="flex justify-between items-center mt-6">
                      <div className="h-8 w-16 bg-gray-200 rounded-md animate-pulse"></div>
                      <div className="h-8 w-24 bg-gray-200 rounded-md animate-pulse"></div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
      
      {/* Testimonials Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">What Our Students Say</h2>
            <div className="w-24 h-1 bg-blue-600 mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gray-50 p-8 rounded-xl shadow-md relative">
              <div className="absolute -top-5 left-8">
                <svg className="h-10 w-10 text-blue-600 opacity-20" fill="currentColor" viewBox="0 0 32 32">
                  <path d="M9.352 4C4.456 7.456 1 13.12 1 19.36c0 5.088 3.072 8.064 6.624 8.064 3.36 0 5.856-2.688 5.856-5.856 0-3.168-2.208-5.472-5.088-5.472-.576 0-1.344.096-1.536.192.48-3.264 3.552-7.104 6.624-9.024L9.352 4zm16.512 0c-4.8 3.456-8.256 9.12-8.256 15.36 0 5.088 3.072 8.064 6.624 8.064 3.264 0 5.856-2.688 5.856-5.856 0-3.168-2.304-5.472-5.184-5.472-.576 0-1.248.096-1.44.192.48-3.264 3.456-7.104 6.528-9.024L25.864 4z" />
                </svg>
              </div>
              
              <p className="text-gray-700 mb-6 font-medium">
                "The courses here have been instrumental in advancing my legal career. The instructors are knowledgeable and the content is top-notch."
              </p>
              
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Image
                    src="/images/profile-img.png"
                    alt="Student"
                    width={40}
                    height={40}
                    className="rounded-full"
                  />
                </div>
                <div className="ml-3">
                  <p className="text-gray-900 font-semibold">Sarah Johnson</p>
                  <p className="text-gray-600">Corporate Lawyer</p>
                </div>
              </div>
            </div>
            
            {/* Add more testimonials as needed */}
          </div>
        </div>
      </section>
      
      {/* Call to Action - Modern Design */}
      <section className="py-20 px-4 bg-gradient-to-r from-blue-600 to-indigo-700 relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10">
          <svg className="absolute left-0 top-0 h-full w-full" viewBox="0 0 800 800">
            <path fill="none" stroke="white" strokeWidth="2" d="M769 229L1037 260.9M927 880L731 737 520 660 309 538 40 599 295 764 126.5 879.5 40 599-197 493 102 382-31 229 126.5 79.5-69-63" />
            <path fill="none" stroke="white" strokeWidth="2" d="M-31 229L237 261 390 382 603 493 308.5 537.5 101.5 381.5M370 905L295 764" />
            <path fill="none" stroke="white" strokeWidth="2" d="M520 660L578 842 731 737 840 599 603 493 520 660 295 764 309 538 390 382 539 269 769 229 577.5 41.5 370 105 295 -36 126.5 79.5 237 261 102 382 40 599 -69 737 127 880" />
          </svg>
        </div>
        
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 text-white">Ready to Take Your Legal Career to the Next Level?</h2>
          <p className="text-xl mb-8 text-blue-100 max-w-3xl mx-auto">Join thousands of legal professionals enhancing their skills through our expert-led courses.</p>
          <div className="flex flex-col sm:flex-row justify-center gap-6">
            <Link 
              href="/courses" 
              className="px-8 py-4 bg-white text-blue-700 font-medium rounded-lg hover:bg-blue-50 transition shadow-lg transform hover:-translate-y-1 hover:shadow-xl"
            >
              Explore Courses
            </Link>
            <Link 
              href="/auth/sign-in" 
              className="px-8 py-4 bg-transparent border-2 border-white text-white font-medium rounded-lg hover:bg-white hover:text-blue-700 transition transform hover:-translate-y-1"
            >
              Sign Up Now
            </Link>
          </div>
        </div>
      </section>
      
      {/* Trusted Organizations Section */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Trusted by Leading Organizations</h2>
            <div className="w-24 h-1 bg-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 max-w-2xl mx-auto">Join the community of prestigious organizations that trust LawLevelUp for their legal education needs.</p>
          </div>
          <div className="flex flex-wrap justify-center items-center gap-x-16 gap-y-10">
            <div className="w-40 h-16 relative grayscale hover:grayscale-0 transition-all duration-300 hover:scale-110">
              <Image src="/assets/company-logos/walmart_logo.svg" alt="Walmart" fill className="object-contain" />
            </div>
            <div className="w-40 h-16 relative grayscale hover:grayscale-0 transition-all duration-300 hover:scale-110">
              <Image src="/assets/company-logos/accenture_logo.svg" alt="Accenture" fill className="object-contain" />
            </div>
            <div className="w-40 h-16 relative grayscale hover:grayscale-0 transition-all duration-300 hover:scale-110">
              <Image src="/assets/company-logos/adobe_logo.svg" alt="Adobe" fill className="object-contain" />
            </div>
            <div className="w-40 h-16 relative grayscale hover:grayscale-0 transition-all duration-300 hover:scale-110">
              <Image src="/assets/company-logos/microsoft_logo.svg" alt="Microsoft" fill className="object-contain" />
            </div>
            <div className="w-40 h-16 relative grayscale hover:grayscale-0 transition-all duration-300 hover:scale-110">
              <Image src="/assets/company-logos/paypal_logo.svg" alt="PayPal" fill className="object-contain" />
            </div>
          </div>
        </div>
      </section>
      
      <Footer />
    </main>
  );
}
