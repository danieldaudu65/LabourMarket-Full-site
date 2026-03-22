import React from 'react';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import { ban } from '../assets';
import JobSelector from '../components/JobSelector';

const SelectSetup = () => {
    return (
        <div>
            <Navbar />
            <div
                style={{
                    backgroundImage: `url(${ban})`,
                    backgroundSize: 'contain',
                    backgroundRepeat: 'no-repeat',
                }}
                className="relative w-full lg:hidden h-[15vh] overflow-hidden"
            />

            <JobSelector />

            <Footer />
        </div>
    );
}

export default SelectSetup;
