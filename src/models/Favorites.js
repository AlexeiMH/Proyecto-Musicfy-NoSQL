"use strict";

import mongoose from 'mongoose';
var Schema = mongoose.Schema;

var FavoritesSchema = new Schema({
    _id: String,
    user_id: String,
    tracks: { type: [String], default: [] },
    albums: { type: [String], default: [] },
    artists: { type: [String], default: [] },
    created_at: {
        type: String,
        default: () => new Date().toISOString(),
    }
}, {
    versionKey: false
});

const Favorites = mongoose.model('Favorites', FavoritesSchema, 'Favorites');

export default Favorites;
