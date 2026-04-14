"use strict";

import { v4 as uuidv4 } from 'uuid';
import Favorites from '../models/Favorites.js';

const createFavorites = async (req, res) => {
  try {
    const params = req.body;
    const fav = new Favorites();
    fav._id = params._id || `fav_${uuidv4()}`;
    fav.user_id = params.user_id;
    fav.tracks = params.tracks || [];
    fav.albums = params.albums || [];
    fav.artists = params.artists || [];

    const stored = await fav.save();
    return res.status(200).send({ status: 'success', favorites: stored });
  } catch (err) {
    console.error('createFavorites error:', err);
    return res.status(500).send({ status: 'Error', message: 'No se pudo crear favorites' });
  }
};

const getFavorites = async (req, res) => {
  try {
    const favorites = await Favorites.find({});
    return res.status(200).send({ status: 'success', favorites });
  } catch (err) {
    console.error('getFavorites error:', err);
    return res.status(500).send({ status: 'Error', message: 'Error al devolver favorites' });
  }
};

const addTrackToFavorites = async (req, res) => {
  try {
    const userId = req.params.userId;
    const { track_id } = req.body;
    if (!userId || !track_id) return res.status(400).send({ status: 'error', message: 'userId and track_id required' });

    // find or create favorites doc for user
    let fav = await Favorites.findOne({ user_id: userId });
    if (!fav) {
      fav = new Favorites({ user_id: userId, tracks: [], albums: [], artists: [] });
    }

    // prevent duplicates
    if (!Array.isArray(fav.tracks)) fav.tracks = [];
    if (fav.tracks.includes(track_id)) {
      return res.status(200).send({ status: 'exists', favorites: fav });
    }

    fav.tracks.push(track_id);
    const updated = await fav.save();
    return res.status(200).send({ status: 'success', favorites: updated });
  } catch (err) {
    console.error('addTrackToFavorites error', err);
    return res.status(500).send({ status: 'error', message: 'Error adding track to favorites' });
  }
};

const removeTrackFromFavorites = async (req, res) => {
  try {
    const userId = req.params.userId;
    const { track_id } = req.body;
    if (!userId || !track_id) return res.status(400).send({ status: 'error', message: 'userId and track_id required' });

    const fav = await Favorites.findOne({ user_id: userId });
    if (!fav) return res.status(404).send({ status: 'error', message: 'Favorites not found' });

    fav.tracks = (fav.tracks || []).filter(t => t !== track_id);
    const updated = await fav.save();
    return res.status(200).send({ status: 'success', favorites: updated });
  } catch (err) {
    console.error('removeTrackFromFavorites error', err);
    return res.status(500).send({ status: 'error', message: 'Error removing track from favorites' });
  }
};

const FavoritesController = { createFavorites, getFavorites, addTrackToFavorites, removeTrackFromFavorites };

export default FavoritesController;
