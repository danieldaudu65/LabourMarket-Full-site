import React, { useEffect, useState } from 'react';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import { replace, success } from '../assets';
import OTPInput from '../components/OTPInput';
import Button from '../components/Button';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { API_URL } from '../confiq';
import { motion, AnimatePresence } from 'framer-motion';

const Verify = () => {
  const [timeLeft, setTimeLeft] = useState(120);
  const [resendCount, setResendCount] = useState(0);
  const [canResend, setCanResend] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false); // ✅ new state

  const location = useLocation();
  const navigate = useNavigate();
  const { email, phone_no, via, full_name, password, confirm_password } = location.state || {};
  const [otp, setOtp] = useState("");

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [timeLeft]);

  const handleSubmit = async (otp) => {
    if (!otp || otp.length < 6) {
      toast.error("Please enter the 6-digit OTP");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/user_auth/signup_stage_two`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          otp,
          fullname: full_name,
          phone_no,
          email,
          password,
          confirm_password
        }),
      });

      const data = await res.json();
      if (data.status === "ok") {
        toast.success("Account verified!");
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", data.user);

        // ✅ Show success animation before navigation
        setShowSuccess(true);
        setTimeout(() => navigate('/signup/setup'), 2000);
      } else {
        toast.error(data.msg || "Verification failed");
      }
    } catch (err) {
      toast.error("Server error, please try again");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = () => {
    const newTime = 120 + (resendCount + 1) * 60;
    setTimeLeft(newTime);
    setResendCount(resendCount + 1);
    setCanResend(false);
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' + s : s}`;
  };

  return (
    <div>
      <Navbar />
      <div
        style={{
          backgroundImage: `url(${replace})`,
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat',
        }}
        className="relative w-full h-[15vh] lg:hidden overflow-hidden"
      />
      <div className='flex lg:h-[100vh]'>
        <div className='bg-[#133157] hidden lg:flex justify-center items-center w-[50%]'>
          <div className='hidden items-center gap-4 xl:flex'>
            <div className='space-y-6 flex flex-col items-center'>
              <img src={replace} className='w-full p-8 pt-24' alt="" />
              <div className='flex gap-5 items-center'>
                <div className='w-5 h-5 rounded-full bg-[#F7A900]' />
                <div className='w-4 h-4 rounded-full bg-white' />
                <div className='w-4 h-4 rounded-full bg-white' />
                <div className='w-4 h-4 rounded-full bg-white' />
              </div>
            </div>
          </div>
        </div>

        <div className='flex justify-center items-center w-full'>
          <div className='p-4 lg:py-15 lg:px-20'>
            <h3 className='text-[#133157] lg:text-4xl font-bold'>
              VERIFY YOUR ACCOUNT
            </h3>
            <p className='text-[14px] mt-4'>
              Please verify your account by entering the six-digit code sent to your phone.
            </p>

            <div className='lg:flex items-center lg:mt-24 mt-12 justify-center'>
              <OTPInput length={6} onChange={setOtp} />
            </div>
s
            <p className='text-[14px] mt-4 m-auto flex justify-center lg:text-md lg:font-semibold lg:mt-2'>
              Didn't receive any code?
              {canResend ? (
                <button onClick={handleResend} className='underline text-blue-500 ml-2'>
                  Resend
                </button>
              ) : (
                <span className='ml-2 text-gray-600'>Resend in {formatTime(timeLeft)}</span>
              )}
            </p>

            <div className='mt-10 flex-col items-center gap-6 flex justify-center mb-12 relative'>
              <Button text="Submit" onClick={() => handleSubmit(otp)} isLoading={loading} />

              {/* ✅ AnimatePresence handles enter/exit animation */}
              <AnimatePresence>
                {showSuccess && (
                  <motion.img
                    key="success"
                    src={success}
                    alt="Success"
                    initial={{ y: 200, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", stiffness: 100, damping: 15 }}
                    className='w-62 lg:w-92 absolute bottom-[-180px]'
                  />
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Verify;
