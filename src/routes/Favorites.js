import express from 'express';
import FavoritesController from '../controllers/FavoritesController.js';

const router = express.Router();

router.post('/createFavorites', FavoritesController.createFavorites);
router.get('/getFavorites', FavoritesController.getFavorites);
router.put('/favorites/:userId/tracks/add', FavoritesController.addTrackToFavorites);
router.put('/favorites/:userId/tracks/remove', FavoritesController.removeTrackFromFavorites);

export default router;
