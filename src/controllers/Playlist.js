'use strict';

import { v4 as uuidv4 } from 'uuid';
import Playlist from '../models/Playlist.js';

const getUserPlaylists = async (req, res) => {
    try {
        const userId = req.params.userId;
        if (!userId) {
            return res.status(400).send({ status: 'Error', message: 'userId requerido' });
        }
            // Obtener playlists donde sea owner OR donde aparezca en followers
            const playlists = await Playlist.find({ $or: [{ owner_id: userId }, { followers: userId }] }).sort('-created_at').exec();
        return res.status(200).send({ status: 'success', playlists });
    } catch (err) {
        console.error('Error getUserPlaylists:', err);
        return res.status(500).send({ status: 'Error', message: 'Error al obtener playlists' });
    }
};

const savePlaylist = async (req, res) => {
    try {
        const params = req.body;
        const playlist = new Playlist();
        playlist._id = `pl_${uuidv4()}`;
        playlist.owner_id = params.user_id || params.owner_id;
        playlist.title = params.title || 'Nueva playlist';
        playlist.description = (typeof params.description !== 'undefined') ? params.description : null;
        playlist.collaborative = !!params.collaborative;
        // normalize incoming tracks (expect array of { track_id, added_by?, added_at? })
        playlist.tracks = Array.isArray(params.tracks) ? params.tracks.map(t => ({
            track_id: t.track_id || t._id || null,
            added_by: t.added_by || playlist.owner_id,
            added_at: t.added_at ? new Date(t.added_at) : new Date()
        })) : [];
        playlist.followers = Array.isArray(params.followers) ? params.followers : [];
        const saved = await playlist.save();
        return res.status(200).send({ status: 'success', playlist: saved });
    } catch (err) {
        console.error('Error savePlaylist:', err);
        return res.status(500).send({ status: 'Error', message: 'Error al guardar playlist' });
    }
};

const deletePlaylist = async (req, res) => {
    try {
        const id = req.params.id;
        const removed = await Playlist.findOneAndDelete({ _id: id }).exec();
        if (!removed) return res.status(404).send({ status: 'Error', message: 'Playlist no encontrada' });
        return res.status(200).send({ status: 'success', playlist: removed });
    } catch (err) {
        console.error('Error deletePlaylist:', err);
        return res.status(500).send({ status: 'Error', message: 'Error al eliminar playlist' });
    }
};

const updatePlaylist = async (req, res) => {
    try {
        const id = req.params.id;
        const update = req.body || {};
        const updated = await Playlist.findOneAndUpdate({ _id: id }, update, { new: true }).exec();
        if (!updated) return res.status(404).send({ status: 'Error', message: 'Playlist no encontrada' });
        return res.status(200).send({ status: 'success', playlist: updated });
    } catch (err) {
        console.error('Error updatePlaylist:', err);
        return res.status(500).send({ status: 'Error', message: 'Error al actualizar playlist' });
    }
};

const addTrackToPlaylist = async (req, res) => {
    try {
        const id = req.params.id;
        if (!id) return res.status(400).send({ status: 'Error', message: 'playlist id requerido' });
        const payload = req.body || {};
        // Expect payload.new_track or payload.track
        const incoming = payload.new_track || payload.track || null;
        if (!incoming || !incoming.track_id) return res.status(400).send({ status: 'Error', message: 'new_track.track_id requerido' });

        // Normalize track object
        const newTrack = {
            track_id: incoming.track_id || incoming._id || null,
            added_by: incoming.added_by || payload.user_id || null,
            added_at: incoming.added_at ? new Date(incoming.added_at) : new Date()
        };

        const updated = await Playlist.findOneAndUpdate(
            { _id: id },
            { $push: { tracks: newTrack } },
            { new: true }
        ).exec();

        if (!updated) return res.status(404).send({ status: 'Error', message: 'Playlist no encontrada' });
        return res.status(200).send({ status: 'success', playlist: updated });
    } catch (err) {
        console.error('Error addTrackToPlaylist:', err);
        return res.status(500).send({ status: 'Error', message: 'Error al agregar track' });
    }
};

const removeTrackFromPlaylist = async (req, res) => {
    try {
        const id = req.params.id;
        if (!id) return res.status(400).send({ status: 'Error', message: 'playlist id requerido' });
        const payload = req.body || {};
        const trackId = payload.track_id || (payload.new_track && payload.new_track.track_id) || null;
        if (!trackId) return res.status(400).send({ status: 'Error', message: 'track_id requerido' });

        const updated = await Playlist.findOneAndUpdate(
            { _id: id },
            { $pull: { tracks: { track_id: trackId } } },
            { new: true }
        ).exec();

        if (!updated) return res.status(404).send({ status: 'Error', message: 'Playlist no encontrada' });
        return res.status(200).send({ status: 'success', playlist: updated });
    } catch (err) {
        console.error('Error removeTrackFromPlaylist:', err);
        return res.status(500).send({ status: 'Error', message: 'Error al remover track' });
    }
};

const PlaylistController = {
    getUserPlaylists,
    savePlaylist,
    deletePlaylist,
    updatePlaylist
    , addTrackToPlaylist
    , removeTrackFromPlaylist
};

export default PlaylistController;
