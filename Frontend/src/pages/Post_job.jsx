import React from 'react';
import Navbar from '../components/Navbar';
import { cb } from '../assets';
import Footer from '../components/Footer';
import Job_Form from '../components/Job_Form';

const Post_job = () => {
    return (
        <div>
            <Navbar />
            <div
                style={{
                    backgroundImage: `url(${cb})`,
                    // backgroundPosition: 'center',
                    backgroundSize: '',
                    backgroundRepeat: 'no-repeat',
                }}
                className=" relative w-[100vw] h-[15vh] bg-contain flex lg:bg-cover lg:h-[50vh] overflow-hidden"
            >
            </div>
            <Job_Form />
            <Footer />

        </div>
    );
}

export default Post_job;
