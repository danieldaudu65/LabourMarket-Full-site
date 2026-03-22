import React from 'react';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import { favoritebg } from '../assets';
import Favourite_artisan from '../components/Favourite_artisan';

const Favourites = () => {
    return (
        <div>
            <Navbar />

            <div
                style={{
                    backgroundImage: `url(${favoritebg})`,
                    backgroundSize: 'cover',
                    backgroundRepeat: 'no-repeat',
                }}
                className="relative w-full h-[15vh] md:hidden overflow-hidden"
            />
            <Favourite_artisan />
            <Footer />
        </div>
    );
}

export default Favourites;
