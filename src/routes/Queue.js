import express from 'express';
import QueueController from '../controllers/QueueController.js';

const router = express.Router();

router.post('/createQueue', QueueController.createQueue);
router.get('/getQueues', QueueController.getQueues);
router.get('/getQueue/:userId', QueueController.getQueue);
router.put('/queue/:userId/add', QueueController.addTrackToQueue);
router.put('/queue/:userId/remove', QueueController.removeTrackFromQueue);
router.put('/queue/:userId/play', QueueController.playTrackNow);
// Play a track that was in history but when invoked from the UI back button
// we want to move the leaving current track into up_next instead of history.
router.put('/queue/:userId/play-from-history', QueueController.playTrackFromHistory);
router.put('/queue/:userId/replace', QueueController.replaceQueue);
router.put('/queue/:userId/position', QueueController.setQueuePosition);
router.put('/queue/:userId/advance', QueueController.advanceQueue);
router.put('/queue/:userId/history/remove', QueueController.removeHistoryEntry);
router.put('/queue/:userId/current/remove', QueueController.removeCurrentTrack);

export default router;
