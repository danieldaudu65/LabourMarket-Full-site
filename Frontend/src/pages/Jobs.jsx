import React from 'react';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import Landing from '../components/Landing';
import Features from '../components/Features';
import Jobs from '../components/Jobs';

const Jobs_page = () => {
    return (
        <div>
            <Navbar />
            <Landing />
            <Features />
            <Jobs />
            <Footer />
        </div>
    );
}

export default Jobs_page;
