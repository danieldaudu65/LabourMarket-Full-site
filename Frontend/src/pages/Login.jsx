import React, { useState } from 'react';
import { ban } from '../assets';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import LoginC from '../components/LoginC';

const Login = () => {

    return (
        <div>
            <Navbar />
            <div
                style={{
                    backgroundImage: `url(${ban})`,
                    backgroundSize: 'cover',
                    backgroundRepeat: 'no-repeat',
                }}
                className="relative w-full h-[15vh] md:hidden overflow-hidden"
            />

            <LoginC />
            <Footer />
        </div>
    );
};

export default Login;
