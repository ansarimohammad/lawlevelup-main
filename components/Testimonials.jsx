'use client';

import React from 'react';

const Testimonial = ({ quote, name, position, location, initials }) => {
  return (
    <div className="bg-gray-50 p-8 rounded-xl shadow-md relative">
      <div className="absolute -top-5 left-8">
        <svg className="h-10 w-10 text-blue-600 opacity-20" fill="currentColor" viewBox="0 0 32 32">
          <path d="M9.352 4C4.456 7.456 1 13.12 1 19.36c0 5.088 3.072 8.064 6.624 8.064 3.36 0 5.856-2.688 5.856-5.856 0-3.168-2.208-5.472-5.088-5.472-.576 0-1.344.096-1.536.192.48-3.264 3.552-7.104 6.624-9.024L9.352 4zm16.512 0c-4.8 3.456-8.256 9.12-8.256 15.36 0 5.088 3.072 8.064 6.624 8.064 3.264 0 5.856-2.688 5.856-5.856 0-3.168-2.304-5.472-5.184-5.472-.576 0-1.248.096-1.44.192.48-3.264 3.456-7.104 6.528-9.024L25.864 4z" />
        </svg>
      </div>
      
      <p className="text-gray-700 mb-6 font-medium">
        "{quote}"
      </p>
      
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
            {initials}
          </div>
        </div>
        <div className="ml-3">
          <p className="text-gray-900 font-semibold">{name}</p>
          <p className="text-gray-600">{position}, {location} 🇮🇳</p>
        </div>
      </div>
    </div>
  );
};

export default function Testimonials() {
  const testimonials = [
    {
      quote: "The courses on LawLevelUp have been tremendously valuable for my practice in Mumbai. The content is relevant to the Indian legal system and has helped me develop expertise in corporate law.",
      name: "Aditya Rao",
      position: "Corporate Lawyer",
      location: "Mumbai",
      initials: "AR"
    },
    {
      quote: "As a judicial clerk in Delhi High Court, I've found the constitutional law courses particularly insightful. The instructors have deep knowledge of Indian legal frameworks and precedents.",
      name: "Priya Mehta",
      position: "Judicial Clerk",
      location: "Delhi",
      initials: "PM"
    },
    {
      quote: "LawLevelUp's specialized courses on tax law have been incredibly beneficial for my practice in Bangalore. The platform provides practical insights relevant to Indian taxation laws and recent GST developments.",
      name: "Rajesh Kumar",
      position: "Tax Attorney",
      location: "Bangalore",
      initials: "RK"
    }
  ];

  return (
    <section className="py-20 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">What Our Students Say</h2>
          <div className="w-24 h-1 bg-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 max-w-2xl mx-auto">Trusted by leading Indian legal professionals from various specialties</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Testimonial 
              key={index}
              quote={testimonial.quote}
              name={testimonial.name}
              position={testimonial.position}
              location={testimonial.location}
              initials={testimonial.initials}
            />
          ))}
        </div>
      </div>
    </section>
  );
} 