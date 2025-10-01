import express from 'express';
import {uploadFile, getImages, getImageById, updateImage, deleteImage} from '../controllers/img.Controller.js';

const router = express.Router();

router.get('/image', getImages);
router.get('/image/:id', getImageById);
router.post('/image', uploadFile);
router.put('/image/:id', updateImage);
router.delete('/image/:id', deleteImage);

export default router;
