import bcrypt from "bcrypt"
import { emailEvent } from "../../utils/event/emailEvent.js";
import { asyncHandler } from "../../utils/response/error.response.js";
import { successResponse } from "../../utils/response/success.response.js";
import { compareHash, generateHash } from "../../utils/security/hash.security.js";
import { generateToken } from "../../utils/security/token.security.js";
import User from "../../Database/models/user.model.js";


export const signup = asyncHandler(async (req, res, next) => {
  const { userName, email, password } = req.body;

  if (await User.findOne({ email })) {
    return next(new Error("Email Exist", { cause: 409 }));
  }
  const hashPassword = generateHash({ plainText: password });
  const user = await User.create({ userName, email, password: hashPassword });
  emailEvent.emit("sendConfirmEmail", { id: user._id, email });
  return successResponse({ res, status: 201, message: "Done" });
});

export const confirmEmail = asyncHandler(async (req, res, next) => {
  const { email, code } = req.body;

  const user = await User.findOne({ email: email })
  if (!user) {
    return next(new Error("User not found", { cause: 404 }));
  }
  if (user.confirmEmail) {
    return next(new Error("Already Verified", { cause: 409 }));
  }
  if (!compareHash({ plainText: code, hashValue: user.confirmEmailOTP })) {
    return next(new Error("Invalid Code ", { cause: 400 }));
  }
  const codeExpiry = new Date(Date.now() + 2 * 60 * 1000);
  user.codeExpiry = codeExpiry;
  await user.save();
  await User.updateOne(
    { email },
    { confirmEmail: true, $unset: { confirmEmailOTP: 0 } }
  );
  return successResponse({ res, status: 200, message: "Done" });
});

export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    return next(new Error("User not found", { cause: 404 }));
  }
  if (!user.confirmEmail) {
    return next(new Error("Please Verify your account first", { cause: 409 }));
  }
  // if (!compareHash({ plainText: password, hashValue: user.password })) {
  //   return next(new Error("Invalid Account", { cause: 400 }));
  // }
  if (!bcrypt.compareSync(password, user.password)) {
    return next(new Error("Invalid Account", { cause: 400 }));
  }
  const national_ID = user.national_ID
  const role = user.role
  const token = generateToken({
    payload: { email, national_ID, role, password: user.password },
    options: { expiresIn: "5h" },
  });
  return successResponse({
    res,
    status: 200,
    message: "Done",
    data: { token },
  });
});

export const forgetPassword = asyncHandler(async (req, res, next) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    return next(new Error("User Not Found", { cause: 404 }));
  }
  if (!user.confirmEmail) {
    return next(new Error("Please confirm your email first", { cause: 404 }));
  }
  const codeExpiry = new Date(Date.now() + 2 * 60 * 1000);
  user.codeExpiry = codeExpiry;
  await user.save();
  emailEvent.emit("forgetPassword", { id: user._id, email });

  return successResponse({ res, status: 200, message: "Done" });
});

export const validForgetPassword = asyncHandler(async (req, res, next) => {
  const { email, code } = req.body;
  const user = await User.findOne({ email }, { isDeleted: false });
  if (!user) {
    return next(new Error("User Not Found", { cause: 404 }));
  }
  if (!user.confirmEmail) {
    return next(new Error("Please confirm your email first", { cause: 404 }));
  }

  if (!compareHash({ plainText: code, hashValue: user.resetPasswordOTP })) {
    return next(new Error("In-valid OTP", { cause: 404 }));
  }

  return successResponse({ res, status: 200, message: "Done" });
});

export const resetPassword = asyncHandler(async (req, res, next) => {
  const { email, code, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    return next(new Error("User Not Found", { cause: 404 }));
  }
  if (!user.confirmEmail) {
    return next(new Error("Please confirm your email first", { cause: 404 }));
  }

  if (!user.resetPasswordOTP) {
    return next(new Error("Code Expiry", { cause: 400 }));
  }
  if (!compareHash({ plainText: code, hashValue: user.resetPasswordOTP })) {
    user.failedAttempts += 1;
    await user.save();
    return next(new Error("In-valid OTP", { cause: 404 }));
  }

  await User.updateOne(
    { email },
    {
      password: generateHash({ plainText: password }),
      changeCredentialTimes: Date.now(),
      $unset: {
        resetPasswordOTP: 0,
      },
    }
  );
  return successResponse({ res, status: 200, message: "Done" });
});

export const updatePassword = asyncHandler(async (req, res, next) => {
  const { oldPassword, password } = req.body;
  const user = await User.findOne({ _id: req.user._id })

  // Compare old password
  const isMatch = await compareHash({ plainText: oldPassword, hashValue: user.password });
  if (!isMatch) {
    return next(new Error('Invalid Old Password', { cause: 400 }));
  }
  // Hash new password
  const newHashedPassword = await generateHash({ plainText: password });
  // Update user's password
  await User.updateOne(
    { _id: req.user._id },
    {
      $set: {
        password: newHashedPassword,
        changeCredentialTimes: Date.now(),
      },
    }
  );

  return successResponse({ res, message: 'Password updated successfully', data: {} });
});
