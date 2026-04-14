'use strict';

import express from 'express';
import UserProfileController from '../controllers/UserProfile.js';

const router = express.Router();

// guardar un perfil
router.post('/saveProfile', UserProfileController.saveProfile);

// login
router.post('/login', UserProfileController.login);

// obtener todos los perfiles
router.get('/getProfiles', UserProfileController.getProfiles);

// obtener perfil por id
router.get('/getProfile/:id', UserProfileController.getProfile);

// eliminar un perfil
router.delete('/deleteProfile/:id', UserProfileController.deleteProfile);

// actualizar un perfil
router.put('/updateProfile/:id', UserProfileController.updateProfile);

export default router;