"use strict";

import { v4 as uuidv4 } from 'uuid';
import Queue from '../models/Queue.js';

const createQueue = async (req, res) => {
  try {
    const params = req.body;
    const queue = new Queue();
    queue._id = params._id || `queue_${uuidv4()}`;
    queue.user_id = params.user_id;
    queue.current_track = params.current_track || null;
    queue.position_ms = params.position_ms || 0;
    queue.up_next = params.up_next || [];
    queue.history = params.history || [];

    const stored = await queue.save();
    return res.status(200).send({ status: 'success', queue: stored });
  } catch (err) {
    console.error('createQueue error:', err);
    return res.status(500).send({ status: 'Error', message: 'No se pudo crear queue' });
  }
};

const getQueues = async (req, res) => {
  try {
    const queues = await Queue.find({});
    return res.status(200).send({ status: 'success', queues });
  } catch (err) {
    console.error('getQueues error:', err);
    return res.status(500).send({ status: 'Error', message: 'Error al devolver queues' });
  }
};

const getQueue = async (req, res) => {
  try {
    const userId = req.params.userId;
    if (!userId) return res.status(400).send({ status: 'error', message: 'userId required' });
    const queue = await Queue.findOne({ user_id: userId });
    if (!queue) return res.status(200).send({ status: 'success', queue: [] });
    // NOTE: Removed automatic promotion from history here. Promotion should only occur
    // on explicit user actions (delete/advance) to avoid cycling when tracks finish naturally.
    // return the full queue document so frontend can display current_track and history
    return res.status(200).send({ status: 'success', queue });
  } catch (err) {
    console.error('getQueue error:', err);
    return res.status(500).send({ status: 'Error', message: 'Error al devolver queue' });
  }
};

const addTrackToQueue = async (req, res) => {
  try {
    const userId = req.params.userId;
    const { track, track_id } = req.body;
    // accept either track_id (preferred) or a track object/string
    let resolvedId = null;
    if (track_id) resolvedId = String(track_id);
    else if (track) {
      if (typeof track === 'string') resolvedId = track;
      else if (typeof track === 'object') resolvedId = String(track._id || track.track_id || track.id || '');
    }
    if (!userId || !resolvedId) return res.status(400).send({ status: 'error', message: 'userId and track_id required' });

    let queue = await Queue.findOne({ user_id: userId });
    if (!queue) {
      queue = new Queue({ user_id: userId, up_next: [], history: [], current_track: null, position_ms: 0 });
    }

    if (!Array.isArray(queue.up_next)) queue.up_next = [];
    // If there's no current_track, set this track as current; otherwise push to up_next
    if (!queue.current_track) {
      queue.current_track = resolvedId;
      queue.position_ms = 0;
    } else {
      queue.up_next.push(resolvedId);
    }
    const updated = await queue.save();
    return res.status(200).send({ status: 'success', queue: updated });
  } catch (err) {
    console.error('addTrackToQueue error:', err);
    return res.status(500).send({ status: 'Error', message: 'Error agregando track a la queue' });
  }
};

const playTrackNow = async (req, res) => {
  try {
    const userId = req.params.userId;
    const { track_id } = req.body;
    if (!userId || !track_id) return res.status(400).send({ status: 'error', message: 'userId and track_id required' });

    let queue = await Queue.findOne({ user_id: userId });
    if (!queue) {
      queue = new Queue({ user_id: userId, up_next: [], history: [], current_track: null, position_ms: 0 });
    }

    // Move previous current_track into history (if exists)
    if (queue.current_track) {
      const prev = queue.current_track;
      const entry = { track_id: String(prev), played_at: new Date().toISOString() };
      if (!Array.isArray(queue.history)) queue.history = [];
      queue.history.unshift(entry);
    }

    // Set the new current track
    queue.current_track = String(track_id);
    queue.position_ms = 0;

    // Remove the chosen track from up_next if present (support string/object entries)
    queue.up_next = (queue.up_next || []).filter(item => {
      if (!item) return false;
      if (typeof item === 'string') return String(item) !== String(track_id);
      if (typeof item === 'object') {
        const variants = [item._id, item.id, item.track_id].filter(Boolean).map(String);
        return !variants.includes(String(track_id));
      }
      return true;
    });

    // Also remove any entries from history that match the chosen track (playing from history should remove it from history)
    queue.history = (queue.history || []).filter(h => {
      if (!h) return false;
      if (typeof h === 'string') return String(h) !== String(track_id);
      if (typeof h === 'object') return String(h.track_id) !== String(track_id);
      return true;
    });

    const updated = await queue.save();
    return res.status(200).send({ status: 'success', queue: updated });
  } catch (err) {
    console.error('playTrackNow error:', err);
    return res.status(500).send({ status: 'Error', message: 'Error setting current track' });
  }
};

// Play a track that was in history: set it as current but move the previous current
// NOT into history — instead insert it at the front of up_next so user can go forward.
const playTrackFromHistory = async (req, res) => {
  try {
    const userId = req.params.userId;
    const { track_id } = req.body;
    if (!userId || !track_id) return res.status(400).send({ status: 'error', message: 'userId and track_id required' });

    let queue = await Queue.findOne({ user_id: userId });
    if (!queue) {
      queue = new Queue({ user_id: userId, up_next: [], history: [], current_track: null, position_ms: 0 });
    }

    // Move previous current into up_next (front) instead of history
    if (queue.current_track) {
      const prev = queue.current_track;
      if (!Array.isArray(queue.up_next)) queue.up_next = [];
      // add previous current to front if not equal to the requested track
      if (String(prev) !== String(track_id)) {
        // avoid duplicates: filter out existing instances first
        queue.up_next = (queue.up_next || []).filter(item => {
          if (!item) return false;
          if (typeof item === 'string') return String(item) !== String(prev);
          if (typeof item === 'object') {
            const variants = [item._id, item.id, item.track_id].filter(Boolean).map(String);
            return !variants.includes(String(prev));
          }
          return true;
        });
        queue.up_next.unshift(String(prev));
      }
    }

    // Set the requested history item as current
    queue.current_track = String(track_id);
    queue.position_ms = 0;

    // Remove the chosen track from up_next if present
    queue.up_next = (queue.up_next || []).filter(item => {
      if (!item) return false;
      if (typeof item === 'string') return String(item) !== String(track_id);
      if (typeof item === 'object') {
        const variants = [item._id, item.id, item.track_id].filter(Boolean).map(String);
        return !variants.includes(String(track_id));
      }
      return true;
    });

    // Remove the chosen track from history (we're playing it now)
    queue.history = (queue.history || []).filter(h => {
      if (!h) return false;
      if (typeof h === 'string') return String(h) !== String(track_id);
      if (typeof h === 'object') return String(h.track_id) !== String(track_id);
      return true;
    });

    const updated = await queue.save();
    return res.status(200).send({ status: 'success', queue: updated });
  } catch (err) {
    console.error('playTrackFromHistory error:', err);
    return res.status(500).send({ status: 'Error', message: 'Error setting current track from history' });
  }
};

const replaceQueue = async (req, res) => {
  try {
    const userId = req.params.userId;
    const { tracks } = req.body; // expected array of track ids (strings)
    if (!userId) return res.status(400).send({ status: 'error', message: 'userId required' });
    if (!Array.isArray(tracks)) return res.status(400).send({ status: 'error', message: 'tracks array required' });

    let queue = await Queue.findOne({ user_id: userId });
    if (!queue) {
      queue = new Queue({ user_id: userId, up_next: [], history: [], current_track: null, position_ms: 0 });
    }

    // sanitize track ids as strings, drop falsy
    const ids = tracks.map(t => (t && typeof t === 'string') ? t : (t && typeof t === 'object' ? (t._id || t.track_id || t.id) : null)).filter(Boolean).map(String);

    if (ids.length === 0) {
      queue.current_track = null;
      queue.up_next = [];
      queue.history = [];
      queue.position_ms = 0;
    } else {
      queue.current_track = ids[0];
      queue.up_next = ids.slice(1);
      queue.history = [];
      queue.position_ms = 0;
    }

    const updated = await queue.save();
    return res.status(200).send({ status: 'success', queue: updated });
  } catch (err) {
    console.error('replaceQueue error:', err);
    return res.status(500).send({ status: 'Error', message: 'Error replacing queue' });
  }
};

const advanceQueue = async (req, res) => {
  try {
    const userId = req.params.userId;
    if (!userId) return res.status(400).send({ status: 'error', message: 'userId required' });

    let queue = await Queue.findOne({ user_id: userId });
    if (!queue) return res.status(404).send({ status: 'error', message: 'Queue not found' });

    // Move current to history if present
    if (queue.current_track) {
      const prev = queue.current_track;
      const entry = { track_id: String(prev), played_at: new Date().toISOString() };
      if (!Array.isArray(queue.history)) queue.history = [];
      queue.history.unshift(entry);
    }

    // Promote next up_next to current if exists
    if (Array.isArray(queue.up_next) && queue.up_next.length > 0) {
      const next = queue.up_next.shift();
      queue.current_track = String(next);
      queue.position_ms = 0;
    } else {
      queue.current_track = null;
      queue.position_ms = 0;
    }

    const updated = await queue.save();
    return res.status(200).send({ status: 'success', queue: updated });
  } catch (err) {
    console.error('advanceQueue error:', err);
    return res.status(500).send({ status: 'Error', message: 'Error advancing queue' });
  }
};

const removeTrackFromQueue = async (req, res) => {
  try {
    const userId = req.params.userId;
    const { track_id } = req.body;
    if (!userId || !track_id) return res.status(400).send({ status: 'error', message: 'userId and track_id required' });

    const queue = await Queue.findOne({ user_id: userId });
    if (!queue) return res.status(404).send({ status: 'error', message: 'Queue not found' });

    // filter up_next: support entries that are strings (ids) or objects with _id/track_id
    queue.up_next = (queue.up_next || []).filter(item => {
      if (!item) return false;
      if (typeof item === 'string') return String(item) !== String(track_id);
      if (typeof item === 'object') {
        const idVariants = [item._id, item.id, item.track_id].filter(Boolean).map(String);
        return !idVariants.includes(String(track_id));
      }
      return true;
    });

    const updated = await queue.save();
    return res.status(200).send({ status: 'success', queue: updated });
  } catch (err) {
    console.error('removeTrackFromQueue error:', err);
    return res.status(500).send({ status: 'Error', message: 'Error removing track from queue' });
  }
};

const removeHistoryEntry = async (req, res) => {
  try {
    const userId = req.params.userId;
    const { track_id } = req.body;
    if (!userId || !track_id) return res.status(400).send({ status: 'error', message: 'userId and track_id required' });

    const queue = await Queue.findOne({ user_id: userId });
    if (!queue) return res.status(404).send({ status: 'error', message: 'Queue not found' });

    // Remove history entries matching the track_id
    queue.history = (queue.history || []).filter(h => {
      if (!h) return false;
      // h may be an object {track_id, played_at} or a string (legacy)
      if (typeof h === 'string') return String(h) !== String(track_id);
      if (typeof h === 'object') return String(h.track_id) !== String(track_id);
      return true;
    });

    const updated = await queue.save();
    return res.status(200).send({ status: 'success', queue: updated });
  } catch (err) {
    console.error('removeHistoryEntry error:', err);
    return res.status(500).send({ status: 'Error', message: 'Error removing history entry' });
  }
};

const removeCurrentTrack = async (req, res) => {
  try {
    const userId = req.params.userId;
    if (!userId) return res.status(400).send({ status: 'error', message: 'userId required' });
    const queue = await Queue.findOne({ user_id: userId });
    if (!queue) return res.status(404).send({ status: 'error', message: 'Queue not found' });


    // Delete current_track permanently (do not add to history).
    // Promote the next up_next item to current if available, otherwise null.
    if (Array.isArray(queue.up_next) && queue.up_next.length > 0) {
      const next = queue.up_next.shift();
      queue.current_track = String(next);
      queue.position_ms = 0;
    } else {
      queue.current_track = null;
      queue.position_ms = 0;
    }

    const updated = await queue.save();
    return res.status(200).send({ status: 'success', queue: updated });
  } catch (err) {
    console.error('removeCurrentTrack error:', err);
    return res.status(500).send({ status: 'Error', message: 'Error removing current track' });
  }
};

// Set the playback position (position_ms) for the user's queue current track
const setQueuePosition = async (req, res) => {
  try {
    const userId = req.params.userId;
    const { position_ms } = req.body;
    if (!userId || typeof position_ms !== 'number') return res.status(400).send({ status: 'error', message: 'userId and numeric position_ms required' });

    const queue = await Queue.findOne({ user_id: userId });
    if (!queue) return res.status(404).send({ status: 'error', message: 'Queue not found' });

    queue.position_ms = Math.max(0, Math.floor(position_ms));
    const updated = await queue.save();
    return res.status(200).send({ status: 'success', queue: updated });
  } catch (err) {
    console.error('setQueuePosition error:', err);
    return res.status(500).send({ status: 'Error', message: 'Error setting queue position' });
  }
};

const QueueController = { createQueue, getQueues, getQueue, addTrackToQueue, removeTrackFromQueue, playTrackNow, playTrackFromHistory, replaceQueue, advanceQueue, removeHistoryEntry, removeCurrentTrack, setQueuePosition };

export default QueueController;
