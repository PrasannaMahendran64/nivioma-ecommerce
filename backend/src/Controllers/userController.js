import bcrypt from "bcrypt";
import axios from "axios";
import { OAuth2Client } from "google-auth-library";

import UserModel from "../Models/authModel.js";
import generateToken from "../utils/GenerateToken.js";

const googleClientId =
  process.env.GOOGLE_CLIENT_ID ||
  "387541158258-dpj91igbi832daam2tb59gaukls77hg7.apps.googleusercontent.com";

const googleClient = new OAuth2Client(googleClientId);

// Reusable user response
const formatUser = (user) => ({
  id: user._id,
  userName: user.userName,
  email: user.email,
  mobilenumber: user.mobilenumber || "",
  authProvider: user.authProvider,
  isAdmin: user.isAdmin,
});

// ==============================
// REGISTER
// ==============================

export const register = async (req, res) => {
  try {
    const { userName, email, mobilenumber, password } = req.body;

    if (!userName || !email || !mobilenumber || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedMobile = mobilenumber.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email",
      });
    }

    if (!/^[6-9]\d{9}$/.test(normalizedMobile)) {
      return res.status(400).json({
        message: "Please enter a valid 10-digit mobile number",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const existingUser = await UserModel.findOne({
      $or: [
        { email: normalizedEmail },
        { mobilenumber: normalizedMobile },
      ],
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email or mobile number already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await UserModel.create({
      userName: userName.trim(),
      email: normalizedEmail,
      mobilenumber: normalizedMobile,
      password: hashedPassword,
      authProvider: "local",
    });

    const token = generateToken(user);

    return res.status(201).json({
      message: "Account created successfully",
      token,
      user: formatUser(user),
    });
  } catch (error) {
    console.error("REGISTER ERROR:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email or mobile number already registered",
      });
    }

    return res.status(500).json({
      message: "Registration failed",
    });
  }
};

// ==============================
// LOGIN
// ==============================

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await UserModel.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (!user.password) {
      return res.status(400).json({
        message: `This account uses ${user.authProvider} login. Please sign in using that provider.`,
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Your account is disabled",
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: "Login successful",
      token,
      user: formatUser(user),
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return res.status(500).json({
      message: "Login failed",
    });
  }
};

// ==============================
// GOOGLE LOGIN
// ==============================

export const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({
        message: "Google credential is required",
      });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: googleClientId,
    });

    const payload = ticket.getPayload();

    if (!payload || !payload.email || !payload.sub) {
      return res.status(401).json({
        message: "Invalid Google account",
      });
    }

    if (!payload.email_verified) {
      return res.status(401).json({
        message: "Google email is not verified",
      });
    }

    const googleId = payload.sub;
    const email = payload.email.toLowerCase();
    const userName = payload.name || email.split("@")[0];

    let user = await UserModel.findOne({
      $or: [{ googleId }, { email }],
    });

    if (user) {
      if (!user.isActive) {
        return res.status(403).json({
          message: "Your account is disabled",
        });
      }

      if (!user.googleId) {
        user.googleId = googleId;
      }

      // Don't replace existing password or provider
      // merely because the user logged in via Google.
      if (!user.userName && userName) {
        user.userName = userName;
      }

      await user.save();
    } else {
      user = await UserModel.create({
        userName,
        email,
        googleId,
        authProvider: "google",
        password: null,
        mobilenumber: null,
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: "Google login successful",
      token,
      user: formatUser(user),
    });
  } catch (error) {
    console.error("GOOGLE LOGIN ERROR:", error);

    return res.status(401).json({
      message: "Google authentication failed",
    });
  }
};

// ==============================
// FACEBOOK LOGIN
// ==============================

// export const facebookLogin = async (req, res) => {
//   try {
//     const { accessToken } = req.body;

//     if (!accessToken) {
//       return res.status(400).json({
//         message: "Facebook access token is required",
//       });
//     }

//     const appAccessToken =
//       `${process.env.FACEBOOK_APP_ID}|${process.env.FACEBOOK_APP_SECRET}`;

//     // Verify the supplied token belongs to this Facebook app
//     const debugResponse = await axios.get(
//       "https://graph.facebook.com/debug_token",
//       {
//         params: {
//           input_token: accessToken,
//           access_token: appAccessToken,
//         },
//       }
//     );

//     const tokenData = debugResponse.data?.data;

//     if (
//       !tokenData?.is_valid ||
//       tokenData.app_id !== process.env.FACEBOOK_APP_ID
//     ) {
//       return res.status(401).json({
//         message: "Invalid Facebook access token",
//       });
//     }

//     const facebookUserId = tokenData.user_id;

//     const profileResponse = await axios.get(
//       "https://graph.facebook.com/me",
//       {
//         params: {
//           fields: "id,name,email",
//           access_token: accessToken,
//         },
//       }
//     );

//     const profile = profileResponse.data;

//     if (!profile?.id || profile.id !== facebookUserId) {
//       return res.status(401).json({
//         message: "Invalid Facebook user",
//       });
//     }

//     if (!profile.email) {
//       return res.status(400).json({
//         message: "Facebook did not provide an email address",
//       });
//     }

//     const email = profile.email.toLowerCase();
//     const userName = profile.name || email.split("@")[0];

//     let user = await UserModel.findOne({
//       $or: [{ facebookId: profile.id }, { email }],
//     });

//     if (user) {
//       if (!user.isActive) {
//         return res.status(403).json({
//           message: "Your account is disabled",
//         });
//       }

//       if (!user.facebookId) {
//         user.facebookId = profile.id;
//       }

//       if (!user.userName && userName) {
//         user.userName = userName;
//       }

//       await user.save();
//     } else {
//       user = await UserModel.create({
//         userName,
//         email,
//         facebookId: profile.id,
//         authProvider: "facebook",
//         password: null,
//         mobilenumber: null,
//       });
//     }

//     const token = generateToken(user);

//     return res.status(200).json({
//       message: "Facebook login successful",
//       token,
//       user: formatUser(user),
//     });
//   } catch (error) {
//     console.error(
//       "FACEBOOK LOGIN ERROR:",
//       error.response?.data || error.message
//     );

//     return res.status(401).json({
//       message: "Facebook authentication failed",
//     });
//   }
// };

// ==============================
// GET CURRENT USER
// ==============================

export const getMe = async (req, res) => {
  return res.status(200).json({
    user: formatUser(req.user),
  });
};