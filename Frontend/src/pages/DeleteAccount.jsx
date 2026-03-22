import React, { useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
// import { toast } from "react-hot-toast";
// import { API_URL } from "../../confiq"; // update path if needed

const DeleteAccount = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // const handleDelete = async (e) => {
  //   e.preventDefault();

  //   if (!email || !password) {
  //     toast.error("Please fill in both fields.");
  //     return;
  //   }

  //   try {
  //     setLoading(true);
  //     const res = await fetch(`${API_URL}/delete-account`, {
  //       method: "DELETE",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({ email, password }),
  //     });

  //     const data = await res.json();

  //     if (!res.ok) {
  //       toast.error(data.message || "Failed to delete account.");
  //     } else {
  //       toast.success("Your account has been deleted.");
  //       setEmail("");
  //       setPassword("");
  //     }
  //   } catch (error) {
  //     toast.error("Something went wrong. Try again.");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  return (
    <div className="min-h-screen  bg-gray-50 px-4">
      <Navbar />
      <div className=" w-full h-[60vh] lg:px-42 lg:py-12 lg:max-w-[60vw]  bg-white  p-6">
        <h1 className="lg:text-4xl font-bold text-red-600 mb-4">
          Delete Account
        </h1>
        <p className="text-gray-600 text-sm mb-6">
          Enter your email and password to confirm account deletion. This action
          <span className="font-semibold text-red-500"> cannot be undone.</span>
        </p>
        <form className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 disabled:bg-red-300"
          >
            {loading ? "Deleting..." : "Delete Account"}
          </button>
        </form>
      </div>
      <Footer />
    </div>
  );
};

export default DeleteAccount;
