import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Testimonies from '../components/Testimonies';

const Reviews = () => {
  return (
    <>
      <Navbar />

      <div className="p-4 lg:px-34 lg:py-12 min-h-screen bg-gray-50">
        <h2 className="text-3xl lg:text-5xl font-extrabold text-center lg:text-left mb-6 text-orange-400">
          Client Reviews
        </h2>
        <p className="mb-6 text-center lg:text-left font-semibold text-gray-600">
          See what clients are saying about our artisans
        </p>

        {/* Testimonials Component */}
        <Testimonies />
      </div>

      <Footer />
    </>
  );
};

export default Reviews;
