import React from 'react';
import Footer from '../components/Footer';
import SimilarAritsan from '../components/SimilarAritsan';
import Navbar from '../components/Navbar';
import Testimonies from '../components/Testimonies';
import Galary from '../components/Galary';
import ArtisanProfile from '../components/ArtisanProfile';
import Artisan_Description from '../components/Artisan_Description';

const Artisan = () => {
    return (
        <div >

            <Navbar />
            <ArtisanProfile />
            <Artisan_Description />
            <Galary />
            <Testimonies/>
            {/* <SimilarAritsan /> */}
            <Footer />
        </div>
    );
}

export default Artisan;
