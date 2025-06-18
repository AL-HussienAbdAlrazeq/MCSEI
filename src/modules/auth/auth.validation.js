import joi from "joi";
import { genders } from "../../Database/models/citizen.model.js";
import { roles } from "../../Database/models/user.model.js";


export const registerVal = joi
  .object({
    email: joi.string().email().required(),
    password: joi.string().required(),
    confirmationPassword: joi.string().valid(joi.ref("password")).required(),
    userName: joi.string().min(3).max(100).required(),
    genders: joi.string().valid(...Object.values(genders)),
    role: joi.string().valid(...Object.values(roles)),
  })
  .required();

export const loginVal = joi
  .object({
    email: joi.string().email().required(),
    password: joi.string().required(),
  })
  .required();

export const sendOTP = joi
  .object({
    email: joi.string().email().required(),
  })
  .required();

export const sendOtpForgetPassword = joi
  .object({
    email: joi.string().email().required(),
  })
  .required();

export const getAllEmailAssociateWithRecoveryEmail = joi
  .object({
    recoveryEmail: joi.string().email().required(),
  }).required();
export const confirmForgetPassword = joi
  .object({
    email: joi.string().email().required(),
    otp: joi.string().length(5).required(),
    password: joi.string().required(),
  }).required();
export const confirmEmailVal = joi
  .object({
    email: joi.string().email().required(),
    code: joi.string().length(4).required(),
  }).required();
export const forgetPasswordValidation = joi
  .object()
  .keys({
    email: joi.string().email().required(),
  }).required();
export const validateForgetPasswordValidation = confirmEmailVal
export const resetPasswordValidation = joi
  .object()
  .keys({
    email: joi.string().email().required(),
    code: joi.string().length(4).required(),
    password: joi.string().required(),
    confirmationPassword: joi.string().valid(joi.ref("password")).required(),
  }).required();

export const updatePasswordValidation = joi
  .object()
  .keys({
    oldPassword: joi.string().required(),
    password: joi.string().not(joi.ref("oldPassword")).required(),
    confirmationPassword: joi.string().valid(joi.ref("password")).required(),
  }).required();
