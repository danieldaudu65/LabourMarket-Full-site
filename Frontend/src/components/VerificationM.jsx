import React, { useState } from 'react';
import { FaTimes, FaCheck } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import ClipLoader from 'react-spinners/ClipLoader';
import toast from 'react-hot-toast';
import { API_URL } from '../confiq';

const VerificationM = ({ onClose, payload }) => {
    // single selected method (email | sms | whatsapp)
    const [selected, setSelected] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const toggleOption = (value) => {
        setSelected((prev) => (prev === value ? '' : value));
    };

    const options = [
        { label: 'SMS', value: 'sms', text: "Choose SMS to get your verification code sent directly to your phone" },
        { label: 'Whatsapp', value: 'whatsapp', text: "Select WhatsApp to receive your verification code instantly via chat." },
        { label: 'Email', value: 'email', text: "Use Email to receive your verification code in your inbox." },
    ];

    const handleProceed = async (e) => {
        e.preventDefault();
        if (loading) return;

        if (!selected) {
            toast.error('Please select a preferred verification method');
            return;
        }

        // basic guard to ensure payload is present
        const { phone_no, email, password, confirm_password, full_name } = payload || {};
        if (!phone_no || !email || !password || !confirm_password) {
            toast.error('Missing signup details. Please go back and fill the form.');
            return;
        }

        try {
            setLoading(true);
            const res = await fetch(`${API_URL}/user_auth/signup_stage_one`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    phone_no,
                    email,
                    password,
                   
                    confirm_password,
                    preferred_method: selected
                })
            });

            const data = await res.json();
            console.log(data);


            if (data.status === 'ok') {
                toast.success('OTP sent successfully');
                onClose();
                // navigate to verify screen, carry email (or phone) if you need it there
                navigate('verify', { state: { email, phone_no, via: selected, password, confirm_password,full_name } });
            } else {
                toast.error(data.msg || 'Something went wrong');
            }
        } catch (err) {
            console.error(err);
            toast.error('Server error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='relative bg-white max-w-md mx-auto p-4'>
            <div onClick={onClose} className='border border-red-600 rounded-full p-2 w-fit absolute top-1 right-2'>
                <FaTimes className='text-red-600 text-[10px]' />
            </div>

            <h2 className='font-bold text-center my-6 text-lg'>
                Select your preferred method for verification
            </h2>

            <div className='flex flex-col gap-4'>
                {options.map((opt) => (
                    <div
                        key={opt.value}
                        className={`flex  items-center gap-4 shadow my-1  cursor-pointer p-3  rounded-lg ${selected === opt.value ? 'bg--600 text-black ' : 'bg-white '
                            }`}
                        onClick={() => toggleOption(opt.value)}
                    >
                        <div
                            className={`w-8 self-start h-6 border rounded-sm flex   items-center justify-center ${selected === opt.value ? 'bg-white text-blue-600' : 'bg-gray-00'
                                }`}
                        >
                            {selected === opt.value && <FaCheck className='text-[10px]' />}
                        </div>
                        <div className='flex-col flex'>
                            <span className='font-bold'>{opt.label}</span>
                            <span>{opt.text}</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className=' flex flex-col items-center my-5'>
                {/* Keep your Link element & classes; intercept click to run API first */}
                <Link
                    to='verify'
                    onClick={handleProceed}
                    className='bg-[#0C67CD]  px-12 py-2 text-white rounded'
                >
                    {loading ? <ClipLoader size={18} /> : 'Proceed'}
                </Link>
            </div>
        </div>
    );
};

export default VerificationM;
