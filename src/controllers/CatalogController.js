"use strict";

import Catalog from '../models/Catalog.js';
import { v4 as uuidv4 } from 'uuid';

const getCatalog = async (req, res) => {
    try {
        const items = await Catalog.find({}).exec();

        // Normalizar reproductions si vienen como objeto { $numberLong: '...' }
        const normalized = items.map(item => {
            const obj = item.toObject ? item.toObject() : { ...item };
            if (obj.reproductions && typeof obj.reproductions === 'object') {
                if (obj.reproductions.$numberLong) {
                    obj.reproductions = Number(obj.reproductions.$numberLong);
                } else {
                    // intentar convertir a número si es convertible
                    const maybeNum = Number(obj.reproductions);
                    obj.reproductions = Number.isFinite(maybeNum) ? maybeNum : obj.reproductions;
                }
            }
            return obj;
        });

        return res.status(200).send({ status: 'success', catalog: normalized });
    } catch (err) {
        console.error('Error obteniendo catalog:', err);
        return res.status(500).send({ status: 'error', message: 'Error al obtener el catálogo' });
    }
};

const saveTrack = async (req, res) => {
    try {
        const params = req.body;
        const track = new Catalog();
        track._id = params._id || uuidv4();
        track.title = params.title;
        track.artists = params.artists || [];
        track.album = params.album || {};
        track.duration_ms = params.duration_ms || 0;
        track.genres = params.genres || [];
        track.tags = params.tags || {};
        track.reproductions = params.reproductions || {};
        track.available_markets = params.available_markets || [];

        const saved = await track.save();
        return res.status(200).send({ status: 'success', track: saved });
    } catch (err) {
        console.error('Error guardando track:', err);
        return res.status(500).send({ status: 'error', message: 'Error al guardar la pista' });
    }
};

export default {
    getCatalog,
    saveTrack,
};
