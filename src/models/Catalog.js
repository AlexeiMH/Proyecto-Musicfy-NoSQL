"use strict";

import mongoose from 'mongoose';
const Schema = mongoose.Schema;

const ArtistSubSchema = new Schema({
    artist_id: String,
    name: String,
}, { _id: false });

const AlbumSubSchema = new Schema({
    album_id: String,
    title: String,
    release_date: Date,
}, { _id: false });

const CatalogSchema = new Schema({
    _id: String,
    title: String,
    artists: [ArtistSubSchema],
    album: AlbumSubSchema,
    duration_ms: Number,
    genres: [String],
    tags: Schema.Types.Mixed,
    reproductions: Schema.Types.Mixed,
    available_markets: [String],
    created_at: {
        type: String,
        default: () => new Date().toISOString(),
    }
}, { versionKey: false });

const Catalog = mongoose.model('Catalog', CatalogSchema, 'Catalog');

export default Catalog;
