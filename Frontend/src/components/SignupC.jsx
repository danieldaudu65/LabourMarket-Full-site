import { Eye, EyeOff } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ModalWrapper from './modalParent';
import VerificationM from './VerificationM';
import { glogin, su1 } from '../assets';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

import { API_URL } from '../confiq';

const SignupC = () => {
  const [agreed, setAgreed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [modelOpening, setModelOpening] = useState(0);

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone_no: '',
    password: '',
    confirm_password: ''
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    /* global google */
    if (window.google) {
      google.accounts.id.initialize({
        client_id: "585174810386-pb0nrcccj6fi76dltm0b2s8rvp7lskms.apps.googleusercontent.com",
        callback: handleGoogleResponse,
      });

      google.accounts.id.renderButton(
        document.getElementById("google-signin"),
        { theme: "outline", size: "large" }
      );
    }
  }, []);

  // useEffect(() => {
  //   toast.error("Toast test: is it showing?");
  // }, []);

  const handleGoogleResponse = async (response) => {
    try {
      const base64Url = response.credential.split(".")[1];
      const decoded = JSON.parse(atob(base64Url));

      console.log("Google User:", decoded);

      const res = await fetch(`${API_URL}/user_auth/google_signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullname: decoded.name,
          email: decoded.email,
          password: decoded.sub,
          confirm_password: decoded.sub,
          phone_no: "",
        }),
      });

      const data = await res.json();
      if (data.status === "ok") {
        toast.success("Signed up with Google!");
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        // localStorage.setItem("user", data.user);
        navigate("/");
      } else {
        toast.error(data.msg || "Signup failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Google login failed");
    }
  };

  // Validate only; open modal if ok. Preferred method is chosen in the modal.
  const openVerificationModal = async () => {
    const { phone_no, email, password, confirm_password, full_name } = form;

    // Start loading
    setLoading(true);

    // Validation checks
    if (!full_name || !email || !phone_no || !password || !confirm_password) {
      toast.error("Please fill all required fields");
      setLoading(false);
      return;
    }

    if (!/^\d{11}$/.test(phone_no)) {
      toast.error("Phone number must be 11 digits");
      setLoading(false);
      return;
    }

    if (!agreed) {
      toast.error("You must agree to the user agreement and privacy policy first");
      setLoading(false);
      return;
    }

    if (password !== confirm_password) {
      toast.error("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/user_auth/signup_stage_one`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name,
          phone_no,
          email,
          password,
          confirm_password,
          preferred_method: "email" // default
        }),
      });

      const data = await res.json();

      if (data.status === 'ok') {
        toast.success('OTP sent successfully');

        // Navigate to verify page with state
        navigate('verify', {
          state: {
            email,
            phone_no,
            via: "email",
            full_name,
            password,
            confirm_password
          }
        });
      } else {
        toast.error(data.msg || "Something went wrong");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  };


  return (
    <>
      <div className='flex lg:h-[100vh]'>
        <div className='bg-[#133157] hidden lg:flex justify-center items-center w-[50%]'>
          <div className='hidden items-center  gap-4 xl:flex'>
            <div className='space-y-6 flex flex-col items-center'>
              <img src={su1} className='w-full' alt="" />
              <div className='flex gap-5 items-center'>
                <div className='w-5 h-5 rounded-full  bg-[#F7A900]' />
                <div className='w-4 h-4 rounded-full bg-white' />
                <div className='w-4 h-4 rounded-full bg-white' />
                <div className='w-4 h-4 rounded-full bg-white' />
              </div>
            </div>
          </div>
        </div>

        <div className='p-4 lg:py-15 lg:px-20 lg:w-[45%]'>

          <div className='mb-8'>
            <h3 className='text-[#133157] lg:text-4xl font- font-bold'>
              Sign Up on LabourMarket
            </h3>
            <p className='text-[14px] mt-4 textg lg:text-lg lg:font-semibold lg:mt-2'>
              Please ensure you enter your full name as it appears in your Int’l passport or National ID card.
            </p>
          </div>

          <div>
            <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4">
              <legend className="text-sm text-gray-600 px-1">Full name</legend>
              <input
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                autoComplete="new-password"
                type="text"
                className="w-full outline-none border-none text-gray-800"
              />
            </fieldset>

            <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4">
              <legend className="text-sm text-gray-600 px-1">Email</legend>
              <input
                name="email"
                value={form.email}
                onChange={handleChange}
                autoComplete="new-password"
                type="email"
                className="w-full outline-none border-none text-gray-800"
              />
            </fieldset>

            <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4">
              <legend className="text-sm text-gray-600 px-1">Phone number</legend>
              <input
                name="phone_no"
                value={form.phone_no}
                onChange={handleChange}
                autoComplete="new-password"
                type="number"
                className="w-full outline-none border-none text-gray-800"
              />
            </fieldset>

            <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4 relative">
              <legend className="text-sm text-gray-600 px-1">Password</legend>
              <input
                name="password"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                type={showPassword ? 'text' : 'password'}
                className="w-full outline-none border-none text-gray-800 pr-10"
              />
              <button
                type="button"
                className="absolute right-3 top-[50%] translate-y-[-50%] text-gray-500"
                onClick={() => setShowPassword(prev => !prev)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </fieldset>

            <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4 relative">
              <legend className="text-sm text-gray-600 px-1">Confirm Password</legend>
              <input
                name="confirm_password"
                value={form.confirm_password}
                onChange={handleChange}
                autoComplete="new-password"
                type={showConfirmPassword ? 'text' : 'password'}
                className="w-full outline-none border-none text-gray-800 pr-10"
              />
              <button
                type="button"
                className="absolute right-3 top-[50%] translate-y-[-50%] text-gray-500"
                onClick={() => setShowConfirmPassword(prev => !prev)}
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </fieldset>
          </div>



          <div className='flex gap-1 items-center'>
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
            />
            <p className="flex  lg:text-md lg:font  text-[12px] flex-wrap">
              I agree to Labour Market&nbsp;
              <Link to="/user-agreement" className="underline text-blue-500 ml-1">user agreement</Link>
              &nbsp;and&nbsp;
              <Link to="/privacy-policy" className="underline text-blue-500 ml-1">privacy policy</Link>
            </p>
          </div>

          <div className=' flex flex-col items-center my-10'>
            <button
              onClick={openVerificationModal}
              disabled={loading}
              className='bg-[#0C67CD] px-12 lg:px-16 lg:py-4 py-2 text-white rounded flex items-center justify-center gap-2'
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                "Join Labour Market"
              )}
            </button>

            <p className='flex mt-3  lg:text-md lg:font justify-end text-[12px]'>
              Already have an account ?{' '}
              <Link to={'/login'} className='underline text-blue-500 ml-2'>Login</Link>
            </p>



            <span className='font-bold mt-4'>OR</span>
            <div id="google-signin" className="my-4">
              <a href="">
                <img src={glogin} className='my-4' alt="" />
              </a>
            </div>
          </div>

          {/* <ModalWrapper onClose={() => setModelOpening(0)} isOpen={modelOpening === 1} >
            Pass the details to the popup
            <VerificationM
              onClose={() => setModelOpening(0)}
              payload={{
                phone_no: form.phone_no,
                email: form.email,
                password: form.password,
                full_name: form.full_name,
                confirm_password: form.confirm_password
              }}
            />
          </ModalWrapper> */}

        </div>
      </div>
    </>
  );
}

export default SignupC;
