'use strict';

import mongoose from "mongoose";
var Schema = mongoose.Schema;

var UserProfileSchema = new Schema({
    _id: String,
    email: String,
    display_name: String,
    country: String,
    password: String,
    created_at: { 
        type: String, // Cambiar el tipo a String
        default: () => new Date().toISOString(), // Guardar como cadena ISO
    },
    preferences: {
        language: String,
        explicit: Boolean,
    }
}, { 
    versionKey: false 
});

const UserProfile = mongoose.model('UserProfile', UserProfileSchema, 'UserProfiles'); // Modelo de mongoose

export default UserProfile; // Exportar como default