
import { useState } from "react";
import {
  FiArrowUpRight,
  FiEye,
  FiEyeOff,
  FiMail,
  FiLock,
  FiUser,
  FiArrowLeft,
  FiPhone
} from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";

import AuthService from "../../services/Services";
// import { GoogleLogin } from "@react-oauth/google";
import SocialLogin from "./SocialLogin";


const SignupPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobilenumber: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
const [success, setSuccess] = useState("");
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setError("");
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");

  const userName = formData.name.trim();
  const email = formData.email.trim().toLowerCase();
  const mobilenumber = formData.mobilenumber.trim();
  const password = formData.password;

  if (!userName || !email || !mobilenumber || !password) {
    setError("Please fill in all fields.");
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError("Please enter a valid email address.");
    return;
  }

  if (!/^[6-9]\d{9}$/.test(mobilenumber)) {
    setError("Please enter a valid 10-digit mobile number.");
    return;
  }

  if (password.length < 6) {
    setError("Password must be at least 6 characters.");
    return;
  }

  setLoading(true);

  try {
    const payload = {
      userName,
      email,
      mobilenumber,
      password,
    };

    const response = await AuthService.signup(payload);

    setSuccess(
      response?.message || "Account created successfully!"
    );

    setFormData({
      name: "",
      email: "",
      mobilenumber: "",
      password: "",
    });

    setTimeout(() => {
      navigate("/login", { replace: true });
    }, 1200);
  } catch (err) {
    setError(
      err.response?.data?.message ||
        "Unable to create account."
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <section className="min-h-screen bg-[#F5F3E9] p-3 sm:p-5 lg:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-24px)] max-w-[1500px] overflow-hidden rounded-[30px] bg-[#FBFAF5] shadow-[0_20px_80px_rgba(16,40,25,0.06)] sm:min-h-[calc(100vh-40px)] lg:grid-cols-2">

        {/* LEFT BRAND PANEL */}
        <div className="relative hidden overflow-hidden bg-[#173824] lg:flex lg:flex-col lg:justify-between">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-60"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=85')",
            }}
          />

          <div className="absolute inset-0 bg-gradient-to-b from-[#102819]/50 via-[#102819]/40 to-[#102819]/90" />

          <div className="relative z-10 p-12 xl:p-16">
            <Link to="/" className="inline-block">
              <img
                src="/Nivioma-logo1.png"
                alt="Nivioma"
                className="h-14 w-auto object-contain brightness-0 invert"
              />
            </Link>

            <div className="mt-16 max-w-lg">
              <p className="text-[10px] font-medium uppercase tracking-[4px] text-[#D5E4B8]">
                The beauty of nature
              </p>

              <h2 className="mt-6 font-serif text-5xl leading-tight text-[#F8F7EF] xl:text-7xl">
                Your skin.
                <br />
                Your ritual.
                <br />
                <span className="italic text-[#D5E4B8]">
                  Your nature.
                </span>
              </h2>

              <p className="mt-8 max-w-sm text-sm leading-8 text-white/70">
                Discover the beauty of slowing down. Thoughtfully crafted
                skincare, inspired by nature and made for your everyday
                ritual.
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-end justify-between p-12 xl:p-16">
            <div>
              <p className="text-[10px] uppercase tracking-[3px] text-white/50">
                A little love for your skin
              </p>

              <p className="mt-3 font-serif text-2xl text-white">
                Naturally, Nivioma.
              </p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/30 text-[#D5E4B8]">
              <FiArrowUpRight size={24} />
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="flex items-center justify-center px-6 py-10 sm:px-12 lg:px-14 xl:px-20">
          <div className="w-full max-w-[460px]">

            {/* MOBILE LOGO */}
            <div className="mb-10 flex justify-center lg:hidden">
              <Link to="/">
                <img
                  src="/Nivioma-logo1.png"
                  alt="Nivioma"
                  className="h-12 w-auto object-contain"
                />
              </Link>
            </div>

            <Link
              to="/"
              className="mb-10 inline-flex items-center gap-2 text-xs text-[#718071] transition hover:text-[#102819]"
            >
              <FiArrowLeft size={15} />
              Back to home
            </Link>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[3px] text-[#718B50]">
                Begin your ritual
              </p>

              <h1 className="mt-4 font-serif text-4xl text-[#102819] sm:text-5xl">
                Create your account.
              </h1>

              <p className="mt-4 text-sm leading-7 text-[#718071]">
                Join Nivioma and discover a more mindful approach to skincare.
              </p>
            </div>

           {/* ERROR */}
{error && (
  <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
    {error}
  </div>
)}
{/* SUCCESS */}
{success && (
  <div className="mt-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
    {success}
  </div>
)}

            {/* FORM */}
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">

              {/* NAME */}
              <div>
                <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[2px] text-[#718071]">
                  Your Name
                </label>

                <div className="flex items-center gap-3 rounded-2xl border border-[#102819]/10 bg-[#F5F3E9] px-5 transition focus-within:border-[#718B50]">
                  <FiUser className="shrink-0 text-[#718B50]" size={17} />

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    required
                    autoComplete="name"
                    className="w-full bg-transparent py-4 text-sm text-[#102819] outline-none placeholder:text-[#A0A496]"
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div>
                <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[2px] text-[#718071]">
                  Email Address
                </label>

                <div className="flex items-center gap-3 rounded-2xl border border-[#102819]/10 bg-[#F5F3E9] px-5 transition focus-within:border-[#718B50]">
                  <FiMail className="shrink-0 text-[#718B50]" size={17} />

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                    autoComplete="email"
                    className="w-full bg-transparent py-4 text-sm text-[#102819] outline-none placeholder:text-[#A0A496]"
                  />
                </div>
              </div>

              {/* MOBILE NUMBER */}
              <div>
                <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[2px] text-[#718071]">
                  Mobile Number
                </label>

                <div className="flex items-center gap-3 rounded-2xl border border-[#102819]/10 bg-[#F5F3E9] px-5 transition focus-within:border-[#718B50]">
                  <FiPhone className="shrink-0 text-[#718B50]" size={17} />

                  <input
  type="tel"
  name="mobilenumber"
  value={formData.mobilenumber}
  onChange={handleChange}
  placeholder="Enter your mobile number"
  required
  maxLength={10}
  autoComplete="tel"
  className="w-full bg-transparent py-4 text-sm text-[#102819] outline-none placeholder:text-[#A0A496]"
/>
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[2px] text-[#718071]">
                  Password
                </label>

                <div className="flex items-center gap-3 rounded-2xl border border-[#102819]/10 bg-[#F5F3E9] px-5 transition focus-within:border-[#718B50]">
                  <FiLock className="shrink-0 text-[#718B50]" size={17} />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    className="w-full bg-transparent py-4 text-sm text-[#102819] outline-none placeholder:text-[#A0A496]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="shrink-0 text-[#718071] transition hover:text-[#102819]"
                  >
                    {showPassword ? <FiEyeOff size={17} /> : <FiEye size={17} />}
                  </button>
                </div>
              </div>

              {/* TERMS */}
              <p className="text-xs leading-6 text-[#899181]">
                By creating an account, you agree to our{" "}
                <Link to="/terms" className="underline underline-offset-4">
                  Terms
                </Link>{" "}
                and{" "}
                <Link to="/privacy" className="underline underline-offset-4">
                  Privacy Policy
                </Link>.
              </p>

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-3 rounded-full bg-[#102819] py-4 text-xs font-semibold uppercase tracking-[2px] text-white transition-all duration-300 hover:bg-[#527342] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating Account..." : "Create My Account"}

                {!loading && (
                  <FiArrowUpRight
                    size={17}
                    className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                )}
              </button>
            </form>

            {/* SOCIAL LOGIN */}
            <SocialLogin onError={setError} />
            {/* LOGIN LINK */}
            <p className="mt-8 text-center text-sm text-[#718071]">
              Already have an account?
              <Link
                to="/login"
                className="ml-2 font-semibold text-[#102819] underline underline-offset-4 transition hover:text-[#718B50]"
              >
                Sign In
              </Link>
            </p>

            <div className="mt-12 text-center">
              <p className="font-serif text-lg italic text-[#718B50]">
                Take care, naturally.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SignupPage;
