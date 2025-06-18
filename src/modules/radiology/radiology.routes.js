import { Router } from "express";
import { validation } from "../../middleware/validation.middleware.js";

import { fileTypes, uploadCloudFile } from "../../utils/multer/cloud.multer.js";
import { createRadiology, deleteRadiology, findAllRadiology, findRadiologyByID, updateRadiology } from "./radiology.controller.js";
import { createRadiologyValidation, deleteRadiologyValidation, updateRadiologyValidation } from "./radiology.validation.js";
import { isAuthenticate, isAuthorized } from "../../middleware/auth.middleware.js";
import { roles } from "../../Database/models/user.model.js";


const radiologyRouter = Router()

radiologyRouter.post('/create-radiology',
    isAuthenticate, isAuthorized(roles.DOCTOR, roles.SUPERADMIN),
    uploadCloudFile(fileTypes.allowedAttachments).array('images', 5),
    validation(createRadiologyValidation),
    createRadiology
)
radiologyRouter.get('/:national_ID', isAuthenticate, findRadiologyByID)
radiologyRouter.patch('/update-radiology/:national_ID/:id',
    isAuthenticate, isAuthorized(roles.DOCTOR, roles.SUPERADMIN),
    uploadCloudFile(fileTypes.allowedAttachments).array('images', 5),
    validation(updateRadiologyValidation),
    updateRadiology
)
radiologyRouter.delete('/delete-radiology/:national_ID/:id',
    isAuthenticate,
    isAuthorized(roles.DOCTOR, roles.ADMIN, roles.SUPERADMIN),
    validation(deleteRadiologyValidation),
    deleteRadiology)

export default radiologyRouter