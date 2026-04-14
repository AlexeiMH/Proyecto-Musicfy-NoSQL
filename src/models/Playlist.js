'use strict';

import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const PlaylistTrackSchema = new Schema({
    track_id: String,
    added_by: String,
    added_at: { type: Date, default: Date.now }
}, { _id: false });

const PlaylistSchema = new Schema({
    _id: String,
    title: { type: String, required: true },
    description: { type: String, default: null },
    owner_id: { type: String, required: true },
    collaborative: { type: Boolean, default: false },
    tracks: { type: [PlaylistTrackSchema], default: [] },
    created_at: { type: Date, default: Date.now },
    followers: { type: [String], default: [] },
    icon: { type: String, default: null }
}, { collection: 'Playlists' });

export default mongoose.model('Playlist', PlaylistSchema);