import React from 'react';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import SignupC from '../components/SignupC';
import { ban } from '../assets';

const Signup = () => {
    return (
        <div>

            <Navbar />
            <div
                style={{
                    backgroundImage: `url(${ban})`,
                    backgroundSize: 'cover',
                    backgroundRepeat: 'no-repeat',
                }}
                className="relative w-full h-[15vh] lg:hidden overflow-hidden"
            />
            <SignupC />
            <Footer />
        </div>
    );
}

export default Signup;
