import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";


import { useAuth } from "../../context/AuthContext";
import AuthService from "../../services/Services";

const SocialLogin = ({ onError }) => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      // Validate Google credential
      const credential = credentialResponse?.credential;

      if (!credential) {
        throw new Error("Google credential is missing.");
      }

      // Send Google credential to backend
      const response = await AuthService.googleLogin(credential);

      // Validate backend response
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

      // Save authentication through AuthContext
      login({
        token,
        user,
      });

      // Redirect after successful login
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Google Login Error:", error);

      onError?.(
        error.response?.data?.message ||
          error.message ||
          "Google login failed. Please try again."
      );
    }
  };

  const handleGoogleError = () => {
    onError?.("Google login failed. Please try again.");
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