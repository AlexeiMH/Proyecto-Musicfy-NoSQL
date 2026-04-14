'use strict'

import express from 'express';
import mongoose from 'mongoose';
import bodyParser from 'body-parser';

const app = express()
const port = 3000
const mongoUrl = 'mongodb://localhost:27017/musicfy';
// configuracion para evitar errores de conexion
mongoose.Promise = global.Promise;

import userProfileRoutes from './routes/UserProfile.js';
import queueRoutes from './routes/Queue.js';
import favoritesRoutes from './routes/Favorites.js';
import catalogRoutes from './routes/Catalog.js';
import playlistRoutes from './routes/Playlist.js';

// Cagar body-parser (peticiones post)
app.use(bodyParser.urlencoded({extended:false}));

// Convertir a json las peticiones
app.use(bodyParser.json());
// Activar CORS para permitir peticiones asincronas y http desde el frontend
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Authorization, X-API-KEY, Origin, X-Requested-With, Content-Type, Accept, Access-Control-Allow-Request-Method');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
    res.header('Allow', 'GET, POST, OPTIONS, PUT, DELETE');
    next();
})

// Cargar archivos de rutas
app.use('/api', userProfileRoutes);
app.use('/api', queueRoutes);
app.use('/api', favoritesRoutes);
app.use('/api', catalogRoutes);
app.use('/api', playlistRoutes);

mongoose.connect(mongoUrl).then(() => {
    console.log("Conectado a la base de datos realizada con exito");
    app.listen(port, () => {
        console.log("Servidor ejecutandose en http://localhost:" + port)
    })
})