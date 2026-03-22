import React, { useState } from 'react';
import Navbar from '../../components/Navbar';
import { logout, sbg } from '../../assets';
import { FaChevronLeft } from 'react-icons/fa';
import Footer from '../../components/Footer';
import { settings } from '../../data/settings';
import { Link, useNavigate } from 'react-router-dom';
import ModalWrapper from '../../components/modalParent';
import Logout from './logout';

const Settings = () => {

    const navigate = useNavigate()
    const [modal, setModal] = useState(false)
    return (
        <div>
            <Navbar />
            <div
                style={{
                    backgroundImage: `url(${sbg})`,
                    backgroundSize: 'cover',
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'center', // ✅ makes it look centered on large screens
                }}
                className="relative w-full h-[15vh] lg:h-[30vh] overflow-hidden"
            >
                <div onClick={() =>navigate(-1)} className="cursor-pointer flex gap-2 lg:px-24 lg:py-10 absolute top-2 left-4 text-white text-sm items-center">
                    <FaChevronLeft className="text-[8px] lg:text-lg" />
                    <p className="lg:text-lg">Back</p>
                </div>
                <p className="h-full text-[22px] lg:text-7xl font-bold m-auto flex justify-center items-center text-white">
                    Settings
                </p>
            </div>


            <div className='lg:h-[70vh] '>

                <div className='p-6 lg:px-64 my-5 lg:text-lg grid gap-3'>
                    {
                        settings.map((set, idx) => (
                            <Link to={`${set.href}`} className='flex lg:py-5 shadow-lg cursor-pointer px-3 w-full p-2 py-3 rounded-md bg-[#F9F9F9] gap-3 items-center text-black font-'>
                                <img className='w-8' src={set.image} alt="" />
                                <p>{set.label}</p>
                            </Link>
                        ))
                    }
                    <div onClick={() => setModal(true)} className='flex shadow-lg cursor-pointer px-3 w-full p-2 py-3 rounded-md bg-[#F9F9F9] gap-3 items-center text-black font-'>
                        <img className='w-8' src={logout} alt="" />
                        <p>Log out</p>
                    </div>
                </div>
            </div>
            <Footer />


            {
                modal && <ModalWrapper isOpen onClose={() => setModal(false)}>
                    <Logout onClose={() => setModal(false)} onNext={() => setModal(false)} />
                </ModalWrapper>
            }
        </div>
    );
}

export default Settings;
