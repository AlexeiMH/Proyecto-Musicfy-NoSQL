    'use strict';
    import { v4 as uuidv4 } from 'uuid';
    import UserProfile from '../models/UserProfile.js';
    import Queue from '../models/Queue.js';
    import Favorites from '../models/Favorites.js';

    // Definir las funciones del controlador
    const saveProfile = async (req, res) => {
        try {
            const params = req.body;
            // Crear un nuevo perfil
            const userProfile = new UserProfile();
            userProfile._id = uuidv4();
            userProfile.email = params.email;
            userProfile.display_name = params.display_name;
            userProfile.password = params.password;
            userProfile.country = params.country;
            userProfile.preferences = params.preferences;
            
            const userProfileStored = await userProfile.save();

            // Crear Queue vacío para este usuario
            try {
                const queue = new Queue();
                queue._id = `queue_${uuidv4()}`;
                queue.user_id = userProfileStored._id;
                queue.current_track = null;
                queue.position_ms = 0;
                queue.up_next = [];
                queue.history = [];
                await queue.save();
            } catch (qErr) {
                console.error('No se pudo crear Queue para el usuario:', qErr);
            }

            // Crear Favorites vacío para este usuario
            try {
                const fav = new Favorites();
                fav._id = `fav_${uuidv4()}`;
                fav.user_id = userProfileStored._id;
                fav.tracks = [];
                fav.albums = [];
                fav.artists = [];
                await fav.save();
            } catch (fErr) {
                console.error('No se pudo crear Favorites para el usuario:', fErr);
            }

            return res.status(200).send({
                status: 'success',
                userProfile: userProfileStored,
            });
        } catch (err) {
            return res.status(500).send({
                status: 'Error',
                message: 'El perfil no se ha guardado',
            });
        }
    };

    const getProfiles = async (req, res) => {
        try {
            const userProfiles = await UserProfile.find({}).sort('-date');
            
            if (!userProfiles || userProfiles.length === 0) {
                return res.status(404).send({
                    status: 'Error',
                    message: 'No hay perfiles que mostrar',
                });
            }
            
            return res.status(200).send({
                status: 'success',
                userProfiles,
            });
        } catch (err) {
            return res.status(500).send({
                status: 'Error',
                message: 'Error al devolver los perfiles',
            });
        }
    };

    const deleteProfile = async (req, res) => {
        try {
            const profileId = req.params.id;
            const userProfileRemoved = await UserProfile.findOneAndDelete({ _id: profileId });
            
            if (!userProfileRemoved) {
                return res.status(404).send({
                    status: 'Error',
                    message: 'No hay perfiles que eliminar',
                });
            }
            
            return res.status(200).send({
                status: 'success',
                userProfile: userProfileRemoved,
            });
        } catch (err) {
            return res.status(500).send({
                status: 'Error',
                message: 'Error al eliminar el perfil',
            });
        }
    };

    const getProfile = async (req, res) => {
        try {
            const profileId = req.params.id;
            const userProfile = await UserProfile.findOne({ _id: profileId }).exec();
            if (!userProfile) {
                return res.status(404).send({ status: 'Error', message: 'Perfil no encontrado' });
            }
            return res.status(200).send({ status: 'success', userProfile });
        } catch (err) {
            console.error('Error en getProfile:', err);
            return res.status(500).send({ status: 'Error', message: 'Error al obtener el perfil' });
        }
    };

    const updateProfile = async (req, res) => {
        try {
            const profileId = req.params.id;
            // Do not allow email to be changed via this endpoint
            const { display_name, country, preferences, newPassword, confirmPassword } = req.body || {};

            // If password change requested, validate
            const updateData = {};
            if (typeof display_name !== 'undefined') updateData.display_name = display_name;
            if (typeof country !== 'undefined') updateData.country = country;
            if (typeof preferences !== 'undefined') updateData.preferences = preferences;

            if (newPassword && newPassword.length > 0) {
                if (!confirmPassword || newPassword !== confirmPassword) {
                    return res.status(400).send({ status: 'Error', message: 'La nueva contraseña y la confirmación no coinciden' });
                }
                // NOTE: passwords are stored in plain text in this project currently
                updateData.password = newPassword;
            }

            const userProfileUpdated = await UserProfile.findOneAndUpdate(
                { _id: profileId },
                updateData,
                { new: true }
            );

            if (!userProfileUpdated) {
                return res.status(404).send({
                    status: 'Error',
                    message: 'No hay perfiles que actualizar',
                });
            }

            return res.status(200).send({
                status: 'success',
                userProfile: userProfileUpdated,
            });
        } catch (err) {
            console.error('Error en updateProfile:', err);
            return res.status(500).send({
                status: 'Error',
                message: 'Error al actualizar el perfil',
            });
        }
    };

    // Nuevo: login por email y password
    const login = async (req, res) => {
        try {
            const { email, password } = req.body || {};

            if (!email || !password) {
                return res.status(400).send({ status: 'Error', message: 'Email y password son requeridos' });
            }

            // Buscar usuario por email (case-insensitive)
            const user = await UserProfile.findOne({ email: { $regex: `^${email}$`, $options: 'i' } }).exec();
            if (!user) {
                return res.status(404).send({ status: 'Error', message: 'Usuario no encontrado' });
            }

            // Comparar password (nota: el proyecto actualmente guarda en texto plano)
            if (user.password !== password) {
                return res.status(401).send({ status: 'Error', message: 'Contraseña incorrecta' });
            }

            return res.status(200).send({ status: 'success', userProfile: user });
        } catch (err) {
            console.error('Error en login:', err);
            return res.status(500).send({ status: 'Error', message: 'Error interno en login' });
        }
    };

    // Crear el objeto UserProfileController
    const UserProfileController = {
        saveProfile,
        getProfiles,
        getProfile,
        deleteProfile,
        updateProfile,
        login,
    };

    // Exportar el controlador
    export default UserProfileController;