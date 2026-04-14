"use strict";

import mongoose from 'mongoose';
var Schema = mongoose.Schema;

var QueueSchema = new Schema({
    _id: String,
    user_id: String,
    current_track: { type: String, default: null },
    position_ms: { type: Number, default: 0 },
    up_next: { type: [String], default: [] },
    history: { type: [{ track_id: String, played_at: String }], default: [] },
    created_at: {
        type: String,
        default: () => new Date().toISOString(),
    }
}, {
    versionKey: false
});

const Queue = mongoose.model('Queue', QueueSchema, 'Queue');

export default Queue;
