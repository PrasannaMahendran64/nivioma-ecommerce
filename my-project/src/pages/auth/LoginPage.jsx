
import { useState } from "react";
import {
  FiArrowUpRight,
  FiEye,
  FiEyeOff,
  FiMail,
  FiLock,
  FiArrowLeft,
} from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import AuthService from "../../services/Services";
import SocialLogin from "./SocialLogin";

const LoginPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

  const email = formData.email.trim().toLowerCase();
  const password = formData.password;

  if (!email || !password) {
    setError("Email and password are required.");
    return;
  }

  setLoading(true);

  try {
    const response = await AuthService.login({
      email,
      password,
    });

    // AuthService returns response.data
    const token =
      response?.token ||
      response?.accessToken ||
      response?.jwt;

    const user =
      response?.user ||
      response?.data?.user ||
      response?.data;

    if (!token) {
      throw new Error("Authentication token was not returned by the server.");
    }

    if (!user || typeof user !== "object") {
      throw new Error("User information was not returned by the server.");
    }

    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));

    window.dispatchEvent(new Event("authChange"));

    navigate("/", { replace: true });
  } catch (err) {
    setError(
      err.response?.data?.message ||
        err.message ||
        "Invalid email or password."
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
                Welcome back
              </p>

              <h1 className="mt-4 font-serif text-4xl text-[#102819] sm:text-5xl">
                Welcome home.
              </h1>

              <p className="mt-4 text-sm leading-7 text-[#718071]">
                Your favourite skincare ritual is waiting for you.
              </p>
            </div>

            {/* ERROR */}
            {error && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* FORM */}
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">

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
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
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

              {/* FORGOT PASSWORD */}
              <div className="flex justify-end">
                <Link
                  to="/forgot-password"
                  className="text-xs text-[#718B50] transition hover:text-[#102819]"
                >
                  Forgot password?
                </Link>
              </div>

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-3 rounded-full bg-[#102819] py-4 text-xs font-semibold uppercase tracking-[2px] text-white transition-all duration-300 hover:bg-[#527342] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing In..." : "Sign In"}

                {!loading && (
                  <FiArrowUpRight
                    size={17}
                    className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                )}
              </button>
            </form>
            <SocialLogin onError={setError} />

            {/* SIGNUP LINK */}
            <p className="mt-8 text-center text-sm text-[#718071]">
              New to Nivioma?
              <Link
                to="/signup"
                className="ml-2 font-semibold text-[#102819] underline underline-offset-4 transition hover:text-[#718B50]"
              >
                Create Account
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

export default LoginPage;
