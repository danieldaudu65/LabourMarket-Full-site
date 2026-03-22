import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ArtisanProfile from '../components/ArtisanProfile';
import Testimonies from '../components/Testimonies';
import SimilarAritsan from '../components/SimilarAritsan';


const Artisan_Review = () => {
    return (
        <div>
            <Navbar/>
            <ArtisanProfile />
            <Testimonies />
            <SimilarAritsan />
            <Footer />
        </div>
    );
}

export default Artisan_Review;
