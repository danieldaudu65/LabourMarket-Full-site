import React from 'react';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import Landing from '../components/Landing';
import Features from '../components/Features';
import ServiceInNeed from '../components/ServiceInNeed';
import Jobs from '../components/Jobs';

const Service = () => {
    return (
        <div>
            <Navbar />
            <Landing />
            <Features />
            <ServiceInNeed />
            <Footer />
        </div>
    );
}

export default Service;
