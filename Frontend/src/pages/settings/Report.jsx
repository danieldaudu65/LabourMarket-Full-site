import React, { useState } from 'react';
import Footer from '../../components/Footer';
import Navbar from '../../components/Navbar';
import { FaChevronLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { ClipLoader } from 'react-spinners';
import toast from 'react-hot-toast';
import { apiRequest } from '../../utils/api';

const Report = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [phone_no, setPhoneNo] = useState('');
  const [report, setReport] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email || !phone_no || !report) {
      toast.error('All fields are required');
      return;
    }
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const { ok, data } = await apiRequest(
        '/user_bug_report/create_bug_report',
        'POST',
        {
          email,
          phone_no,
          report,
          platform: 'web',
        },
        token
      );

      if (ok && data.status === 'ok') {
        toast.success('Report submitted successfully');
        setEmail('');
        setPhoneNo('');
        setReport('');
        navigate(-1);
      } else {
        toast.error(data?.msg || 'Something went wrong');
      }
    } catch (err) {
      toast.error('Error submitting report');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className='p-4 lg:px-64'>
        <div
          onClick={() => navigate(-1)}
          className='flex gap-2 top-2 left-4 text-blue-400 text-sm items-center'
        >
          <FaChevronLeft className='text-[8px] lg:text-lg' />
          <p className='lg:text-lg'>Back</p>
        </div>
        <p className='h-[100%] text-[16px]  mb-6 lg:text-4xl font-bold lg:mt-5  text-left w-full flex justify-center items-center lg:justify-start text-black '>
          Report a Bug / Give Feedback
        </p>

        <div className='lg:w-1/2 lg:m-auto'>
          <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4 relative">
            <legend className="text-sm text-gray-600 px-1">Email</legend>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="new-password"
              className="w-full outline-none border-none text-gray-800 pr-10"
            />
          </fieldset>

          <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4 relative">
            <legend className="text-sm text-gray-600 px-1">Phone Number</legend>
            <input
              value={phone_no}
              onChange={(e) => setPhoneNo(e.target.value)}
              autoComplete="new-password"
              className="w-full outline-none border-none text-gray-800 pr-10"
            />
          </fieldset>

          <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4 relative">
            <legend className="text-sm text-gray-600 px-1">Your message</legend>
            <textarea
              rows={8}
              value={report}
              onChange={(e) => setReport(e.target.value)}
              autoComplete="new-password"
              className="w-full outline-none border-none text-gray-800 pr-10"
            />
          </fieldset>

          <button
            type="submit"
            onClick={handleSubmit}
            className='bg-[#0C67CD] mt-34 mb-12 py-3 my-8 w-1/2 text-white flex items-center justify-center m-auto'
            disabled={loading}
          >
            {loading ? <ClipLoader size={20} color="#fff" /> : 'Send Message'}
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Report;
