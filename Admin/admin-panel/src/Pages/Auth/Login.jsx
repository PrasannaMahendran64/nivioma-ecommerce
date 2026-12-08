
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Leaf, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useAdmin } from "../../Context/AdminContext";
import toast from "react-hot-toast";
const Login = () => {
  const { login } = useAdmin();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!email.trim() || !password) {
    toast.error("Please enter your email and password.");
    return;
  }

  const toastId = toast.loading("Signing in...");

  setLoading(true);

  try {
    await login(email, password);

    toast.success("Login successful!", {
      id: toastId,
    });

    navigate("/admin", { replace: true });
  } catch (err) {
    console.error("Admin login error:", err);

    toast.error(
      err.response?.data?.message || "Login failed. Try again.",
      { id: toastId }
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f3eb] px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-[#e4e8df] bg-white p-8 shadow-xl sm:p-10">

        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#173d2b] text-white">
            <Leaf size={30} />
          </div>

          <h1 className="text-3xl font-semibold tracking-wide text-[#173d2b]">
            nivioma
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Administration Portal
          </p>
        </div>

        <div className="mb-7">
          <h2 className="text-2xl font-semibold text-gray-900">
            Welcome Back
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Sign in to manage your Nivioma store.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@nivioma.com"
              required
              autoComplete="username"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-[#173d2b] focus:ring-2 focus:ring-[#173d2b]/10"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 pr-12 outline-none focus:border-[#173d2b] focus:ring-2 focus:ring-[#173d2b]/10"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#173d2b] py-3.5 font-medium text-white transition hover:bg-[#24563b] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LockKeyhole size={18} />
            {loading ? "Signing in..." : "Sign In"}
          </button>

        </form>

        <p className="mt-8 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} Nivioma. Admin Portal.
        </p>
      </div>
    </div>
  );
};

export default Login;