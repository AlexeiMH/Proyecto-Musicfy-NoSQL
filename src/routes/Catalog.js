"use strict";

import express from 'express';
import CatalogController from '../controllers/CatalogController.js';

const router = express.Router();

router.get('/getCatalog', CatalogController.getCatalog);
router.post('/saveTrack', CatalogController.saveTrack);

export default router;
