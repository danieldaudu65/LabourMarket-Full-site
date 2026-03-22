import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { CgDanger } from "react-icons/cg";
import { GoUnlock } from "react-icons/go";
import { glogin, l1, l2, l3, l4, l5, l6, l7 } from '../assets';
import ClipLoader from "react-spinners/ClipLoader";
import toast, { Toaster } from 'react-hot-toast';
import { API_URL } from '../confiq';
import ModalWrapper from './modalParent'
import BlockComponent from './BlockComponent';
const LoginC = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [recoverPassword, setRecoverPassword] = useState(false);
  const [emailSubmit, setEmailSubmit] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const [blockModal, setBlockModal] = useState({
    isOpen: false,
    is_banned: false,
    is_blocked: false,
  });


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


  const handleGoogleResponse = async (response) => {
    try {
      const base64Url = response.credential.split(".")[1];
      const decoded = JSON.parse(atob(base64Url));

      console.log("Google User:", decoded);

      const res = await fetch(`${API_URL}/user_auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: decoded.email,
          password: decoded.sub,

        }),
      });

      const data = await res.json();

      if (data.status === "ok") {
        const user = data.user;

        if (user?.is_blocked || user?.is_banned) {
          toast.error(
            user?.is_banned
              ? "Your account has been permanently banned."
              : "Your account has been temporarily blocked."
          );
          setBlockModal({ isOpen: true, is_banned: user?.is_banned, is_blocked: user?.is_blocked });
          return;
        }

        toast.success("Login successful!");
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('user_sub', JSON.stringify(data.subscription));

        navigate('/'); // ✅ will now fire
      } else {
        toast.error(data.msg || "Login failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Google login failed");
    }
  };

  // Function to update subscription status
  const updateSubscriptionStatus = async (token) => {
    try {
      const res = await fetch(`${API_URL}/update_subscriptions_status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          From: "user",
        },
      });

      const data = await res.json();
      if (!res.ok) {
        console.warn("Failed to update subscription status:", data.msg);
      } else {
        console.log("Subscription status updated successfully");
      }
    } catch (err) {
      console.error("Error updating subscription status:", err);
    }
  };


  // Login handler
  const handleLogin = async () => {
    if (!email || !password) {
      toast.error("Email and password are required");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/user_auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      setLoading(false);

      if (res.ok) {
        const user = data.user;

        if (user?.is_blocked || user?.is_banned) {
          toast.error(
            user?.is_banned
              ? "Your account has been permanently banned."
              : "Your account has been temporarily blocked."
          );
          setBlockModal({ isOpen: true, is_banned: user?.is_banned, is_blocked: user?.is_blocked });
          return;
        }

        // Save token and user
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('user_sub', JSON.stringify(data.subscription));

        // ✅ Update subscription status
        await updateSubscriptionStatus(data.token);

        toast.success("Login successful!");
        navigate('/'); // redirect to home
      }
      else {
        toast.error(data.msg || "Login failed");
      }
    } catch (err) {
      setLoading(false);
      console.error(err);
      toast.error("Something went wrong");
    }
  };


  // Recover password handler
  const handleRecoverPassword = async () => {
    if (!email) {
      toast.error("Email is required");
      return;
    }

    // Validate that it's a Gmail address
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!gmailRegex.test(email)) {
      toast.error("Please enter a valid Gmail address");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/user_auth/forgot_password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await res.json();
      setLoading(false);

      if (res.ok) {
        toast.success("Recovery email sent!");
        setEmailSubmit(true);
      } else {
        toast.error(data.msg || "Failed to send recovery email");
      }
    } catch (err) {
      setLoading(false);
      console.error(err);
      toast.error("Something went wrong");
    }
  };

  return (
    <>
      <Toaster position="top-right" />
      <div className='flex lg:h-[100vh]'>

        <div className='bg-[#133157] hidden xl:flex justify-center items-center w-[50%]'>
          <div className='hidden items-center gap-4 xl:flex'>
            <div className='space-y-3'>
              <img src={l1} className='w-64' alt="" />
              <img src={l2} className='w-64' alt="" />
            </div>
            <div className='space-y-3'>
              <img src={l3} className='w-64' alt="" />
              <img src={l4} className='w-64' alt="" />
              <img src={l5} className='w-64' alt="" />
            </div>
            <div className='space-y-3'>
              <img src={l6} className='w-64' alt="" />
              <img src={l7} className='w-64' alt="" />
            </div>
          </div>
        </div>

        <div className='p-6 lg:py-15 lg:px-20 w-full lg:w-[45%]'>
          {recoverPassword ? (
            <div className='mb-8'>
              <h3 className='text-[#133157] lg:text-4xl font-bold'>RECOVER PASSWORD</h3>
              <p className='text-[14px] lg:pr-32 textg lg:text-lg lg:font-normal lg:mt-2'>
                Please enter the email used to create your account with LabourMarket and we would send password recovery instructions.              </p>
            </div>
          ) : (
            <div className='mb-8'>
              <h3 className='text-[#133157] lg:text-4xl font-bold'>
                Login to LabourMarket<span className='font-normal italic'></span>
              </h3>
              <p className='text-[14px] textg lg:text-lg lg:font-semibold lg:mt-2'>
                It's good to see you again.
              </p>
            </div>
          )}

          <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4">
            <legend className="text-sm text-gray-600 px-1">Email</legend>
            <input
              autoComplete="new-password"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full outline-none border-none text-gray-800"
            />
          </fieldset>

          {!recoverPassword && (
            <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4 relative">
              <legend className="text-sm text-gray-600 px-1">Password</legend>
              <input
                autoComplete="new-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
          )}

          <p className='flex justify-end lg:text-lg lg:font-semibold text-[12px]'>
            {recoverPassword ? (
              <>Back to <Link onClick={() => { setRecoverPassword(false); setEmailSubmit(false); }} className='underline text-blue-500 ml-2'>Login</Link></>
            ) : (
              <>Forget Password? <Link onClick={() => setRecoverPassword(true)} className='underline text-blue-500 ml-2'>Recover it</Link></>
            )}
          </p>

          <div className='flex flex-col items-center my-10'>
            {recoverPassword ? (
              <button
                onClick={handleRecoverPassword}
                className='bg-[#0C67CD] lg:px-16 lg:py-4 lg:mt-4 px-12 py-2 text-white rounded flex justify-center items-center gap-2'
                disabled={loading}
              >
                {loading ? <ClipLoader size={20} color="white" /> : "Submit Email"}
              </button>
            ) : (
              <button
                onClick={handleLogin}
                className='bg-[#0C67CD] lg:mt-4 px-12 lg:px-16 lg:py-4 py-2 text-white rounded flex justify-center items-center gap-2'
                disabled={loading}
              >
                {loading ? <ClipLoader size={20} color="white" /> : "Login to Labour Market"}
              </button>
            )}

            <p className='flex lg:text-lg lg:font justify-end text-[12px] mt-2'>
              New to Labour Market ? <Link to={'/signup'} className='underline text-blue-500 ml-2'>Sign up</Link>
            </p>

            <span className='font-bold mt-4'>OR</span>
            <div id="google-signin" className="my-4">
              <a href="">
                <img src={glogin} className='my-4' alt="" />
              </a>
            </div>
          </div>

          {recoverPassword && emailSubmit && (
            <div className='bg-[#a8a8a833] gap-4 border border-gray-200 p-4 py-8 mt-12 w-full lg:w-[70%] m-auto rounded-xl flex justify-center items-center flex-col'>
              <GoUnlock className='text-[blue]' />
              <p className='flex w-[70%] text-center justify-end text-[12px]'>
                We have sent password recovery instructions to your email
              </p>
            </div>
          )}
        </div>

        {blockModal.isOpen && (
          <ModalWrapper isOpen={blockModal.isOpen} onClose={() => setBlockModal({ isOpen: false, is_banned: false, is_blocked: false })}>
            <BlockComponent
              is_banned={blockModal.is_banned}
              is_blocked={blockModal.is_blocked}
            />
          </ModalWrapper>
        )}

      </div>
    </>
  );
};

export default LoginC;
