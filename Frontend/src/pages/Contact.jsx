import React from 'react';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import { cb, map } from '../assets';
import { FaFacebook, FaInstagram, FaLinkedin } from 'react-icons/fa';
import { FaLinkedinIn, FaX, FaXTwitter } from 'react-icons/fa6';

const Contact = () => {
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
                <p className='h-full text-[22px] lg:text-7xl font-bold m-auto flex justify-center items-center text-white '>Contact Us</p>
            </div>
            <div className='lg:flex lg:px-35  lg:py-10 w-full'>


                <div className='p-6   w-full-mt-12 text-'>

                    <img src={map} className='lg:w-[755px]' alt="" />
                </div>
                <div className=' lg:w-[45%]'>


                    <div className='p-6 lg:flex gap-12 text-[12px]'>
                        <div className='flex lg:flex-col gap- justify-between lg:justify-start lg:gap-8' >
                            <div>
                                <h3 className='font-bold lg:text-xl text-lg'>Location</h3>



                                <p className='text-[18px]'> Suite 204, Atlantic Plaza,<br />  23 Admiralty Way, Lekki Phase 1, <br /> Lagos, Nigeria</p>
                            </div>
                            <div>
                                <h3 className='font-bold lg:text-xl text-lg'>Contact Us</h3>
                                <p className='text-[18px]'>Phone: (234) 802 416 8778</p>
                                <p className='text-[18px]'>Email :support@labourmarket.org</p>
                            </div>
                        </div>
                        <div className='flex lg:flex-col justify-between lg:justify-start items- mt-3  gap-8'>
                            <div>
                                <h3 className='font-bold lg:text-xl text-lg'>Our Hours</h3>
                                <p className='text-[18px]'>MON-FRI 08:00 - 18:00</p>
                            </div>
                            <div>

                                <h3 className='font-bold lg:text-xl lg:mb-2 text-lg'>Follow Us</h3>
                                <div className='flex gap-3 mb-4'>

                                    {
                                        [<FaFacebook />, <FaInstagram />, <FaLinkedinIn />, <FaXTwitter />].map((item, index) => (
                                            <div key={index} className={` ${index === 0 ? 'bg-[#F6A120]' : "bg-[#383D38]"} text-white cursor-pointer text-[14px] lg:text-[18px] rounded-full   p-2`}>
                                                {item}
                                            </div>
                                        ))
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className='p-6'>
                        <h2 className="text-xl lg:w-full font-bold mb-4">Get In Touch</h2>

                        <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4">
                            <legend className="text-sm text-gray-600 px-1">Name</legend>
                            <input
                                type="text"
                                className="w-full outline-none border-none text-gray-800"
                            />
                        </fieldset>

                        <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4">
                            <legend className="text-sm text-gray-600 px-1">Email</legend>
                            <input
                                type="email"
                                className="w-full outline-none border-none text-gray-800"
                            />
                        </fieldset>

                        <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4">
                            <legend className="text-sm text-gray-600 px-1">Message</legend>
                            <textarea
                                rows="4"
                                className="w-full outline-none border-none text-gray-800 resize-none"
                            ></textarea>
                        </fieldset>

                        <button className='bg-[#0C67CD] px-12 flex justify-center items-center mx-auto my-4 mt-4 rounded-sm py-2 text-white'>Submit</button>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
}

export default Contact;
