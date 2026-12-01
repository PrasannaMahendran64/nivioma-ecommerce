
import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";
import AuthService from "../../services/Services";

const SocialLogin = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const credential = credentialResponse?.credential;

      if (!credential) {
        throw new Error("Google credential is missing.");
      }

      const response = await AuthService.googleLogin(credential);

      const token =
        response?.token ||
        response?.accessToken ||
        response?.jwt;

      const user =
        response?.user ||
        response?.data?.user;

      if (!token || !user) {
        throw new Error(
          "Authentication token or user information is missing."
        );
      }

      login({ token, user });

      toast.success("Google login successful!");

      navigate("/", { replace: true });
    } catch (error) {
      console.error("Google Login Error:", error);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Google login failed. Please try again."
      );
    }
  };

  const handleGoogleError = () => {
    toast.error("Google login failed. Please try again.");
  };

  return (
    <div className="mt-6 space-y-4">
      {/* Divider */}
      <div className="relative flex items-center">
        <div className="flex-1 border-t border-[#102819]/10" />

        <span className="mx-4 text-xs font-medium tracking-wider text-[#718071]">
          OR CONTINUE WITH
        </span>

        <div className="flex-1 border-t border-[#102819]/10" />
      </div>

      {/* Google Login */}
      <div className="flex justify-center">
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={handleGoogleError}
          theme="outline"
          shape="rectangular"
          size="large"
          text="continue_with"
          width="350"
        />
      </div>
    </div>
  );
};

export default SocialLogin;
