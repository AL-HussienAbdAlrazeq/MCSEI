import { Router } from "express";
import { validation } from "../../middleware/validation.middleware.js";
import {
  confirmEmail,
  forgetPassword,
  login,
  resetPassword,
  signup,
  updatePassword,
  validForgetPassword
} from "./auth.controller.js";
import {
  confirmEmailVal,
  forgetPasswordValidation,
  loginVal,
  registerVal,
  resetPasswordValidation,
  updatePasswordValidation,
  validateForgetPasswordValidation,
} from "./auth.validation.js";
import { isAuthenticate } from "../../middleware/auth.middleware.js";

const authRouter = Router();


authRouter.post("/signup", validation(registerVal), signup);
authRouter.post(
  "/confirm-email",
  validation(confirmEmailVal),
  confirmEmail
);
authRouter.post("/login", validation(loginVal), login);

authRouter.patch(
  "/forget-password",
  validation(forgetPasswordValidation),
  forgetPassword
);

authRouter.patch(
  "/valid-forget-password",
  validation(validateForgetPasswordValidation),
  validForgetPassword
);
authRouter.patch(
  "/reset-password",
  validation(resetPasswordValidation),
  resetPassword
);

authRouter.patch(
  "/update-password",
  validation(updatePasswordValidation),
  isAuthenticate,
  updatePassword
);



export default authRouter;
