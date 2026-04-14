'use strict';

import express from 'express';
import PlaylistController from '../controllers/Playlist.js';

const router = express.Router();

router.get('/getPlaylists/:userId', PlaylistController.getUserPlaylists);
router.post('/savePlaylist', PlaylistController.savePlaylist);
router.delete('/deletePlaylist/:id', PlaylistController.deletePlaylist);
router.put('/updatePlaylist/:id', PlaylistController.updatePlaylist);
router.put('/:id/addTrack', PlaylistController.addTrackToPlaylist);
// Also expose route under /playlists/:id/addTrack so frontend can call /api/playlists/:id/addTrack
router.put('/playlists/:id/addTrack', PlaylistController.addTrackToPlaylist);
// remove track
router.put('/:id/removeTrack', PlaylistController.removeTrackFromPlaylist);
router.put('/playlists/:id/removeTrack', PlaylistController.removeTrackFromPlaylist);

export default router;
