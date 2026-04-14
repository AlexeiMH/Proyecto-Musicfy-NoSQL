<template>
    <div id="spotify-clone" :class="{ 'sidebar-collapsed': isSidebarCollapsed }">
        <!-- INICIO: BARRA LATERAL (SIDEBAR) -->
        <aside class="sidebar">
            <div class="library">
                <div class="library-header">
                    <button @click="toggleSidebar" class="library-title-button">
                        <BookCopy />
                        <span class="library-title-text">Tu biblioteca</span>
                    </button>
                </div>
                <!-- Usamos v-show para ocultar y mostrar estos elementos con una posible animación -->
                <div v-show="!isSidebarCollapsed" class="library-content">
                    <!-- filtros removidos: aside mostrará directamente la lista de Playlists -->
                    <div class="library-items">
                        <!-- INICIO: SECCIÓN DE BÚSQUEDA DINÁMICA -->
                            <div class="library-search-container">
                                <div class="search-active-view">
                                    <Search class="search-icon-active" />
                                    <input ref="librarySearchInput" type="text" placeholder="Buscar en Tu biblioteca"
                                        v-model="librarySearchQuery" />
                                    <button v-if="librarySearchQuery" @click="clearLibrarySearch" class="clear-button">
                                        <X class="clear-icon" />
                                    </button>
                                </div>
                            </div>
                        <div class="library-title-label">Playlists</div>
                        <!-- FIN: SECCIÓN DE BÚSQUEDA DINÁMICA -->

                        <!-- AÑADIDO: Lista dinámica que muestra los items filtrados -->
                        <!-- (Crear) se mostrará al final de la sección de Playlists (incluye Favoritos) -->
                        <ul class="item-list-container">
                            <template v-if="activeLibraryFilter === 'Playlists'">
                                <li v-for="pl in filteredPlaylists" :key="pl._id" class="playlist-item" @click.stop="openPlaylist(pl)">
                                    <!-- Icon/logo para playlist: usa pl.icon si existe, sino un SVG de disco -->
                                    <div class="playlist-icon">
                                        <template v-if="pl.icon">
                                            <img :src="pl.icon" :alt="pl.title" />
                                        </template>
                                        <template v-else>
                                            <!-- Icono por defecto: líneas + triángulo de play -->
                                            <svg class="playlist-logo" viewBox="0 0 64 64" width="48" height="48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                                                <rect x="6" y="14" width="52" height="6" rx="3" fill="rgba(255,255,255,0.08)" />
                                                <rect x="6" y="28" width="38" height="6" rx="3" fill="rgba(255,255,255,0.06)" />
                                                <rect x="6" y="42" width="44" height="6" rx="3" fill="rgba(255,255,255,0.04)" />
                                                <polygon points="46,32 46,44 56,38" fill="#1db954" />
                                            </svg>
                                        </template>
                                    </div>
                                    <div class="item-text">
                                        <p class="item-title">{{ pl.title }}</p>
                                        <p class="item-subtitle">{{ (pl.tracks && pl.tracks.length) ? (pl.tracks.length + ' canciones') : '0 canciones' }}</p>
                                    </div>
                                </li>
                            </template>
                            <template v-else>
                                <li v-for="item in filteredLibraryItems" :key="item.id">
                                    <img :src="item.image" :alt="item.title" />
                                    <div>
                                        <p class="item-title">{{ item.title }}</p>
                                        <p class="item-subtitle">{{ item.subtitle }}</p>
                                    </div>
                                </li>
                            </template>
                        </ul>
                        <!-- Quick access buttons removed from expanded aside; moved to collapsed state -->
                        <!-- Mostrar siempre el botón de crear al final de la sección de Playlists -->
                        <div v-if="activeLibraryFilter === 'Playlists'" class="create-playlist-area">
                            <button class="create-playlist-button" @click="openCreateModal">+ Crear playlist</button>
                        </div>
                    </div>
                </div>
                <!-- Acciones visibles cuando la sidebar está colapsada -->
                <div v-if="isSidebarCollapsed" class="collapsed-actions">
                    <div class="collapsed-top">
                        <div class="collapsed-playlists">
                            <button v-for="pl in filteredPlaylists" :key="pl._id" class="icon-playlist-btn" :title="pl.title" @click.stop.prevent="openPlaylist(pl)">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="7" width="14" height="2" rx="1" fill="#b3b3b3"/><rect x="3" y="11" width="10" height="2" rx="1" fill="#b3b3b3"/></svg>
                            </button>
                        </div>
                    </div>
                    <div class="collapsed-bottom">
                        <button class="icon-small-btn create-collapsed" title="Crear playlist" @click.stop.prevent="openCreateModal()" aria-label="Crear playlist">+</button>
                    </div>
                </div>
            </div>
        </aside>
        <!-- FIN: BARRA LATERAL (SIDEBAR) -->

        <!-- INICIO: CONTENIDO PRINCIPAL (MAIN CONTENT) -->
        <main class="main-content">
            <header class="main-header">

                <!-- Barra de Búsqueda -->
                 
                <div class="search-bar">
                    <button class="sidebar-button">
                        <Search class="search-icon" />
                    </button>
                    <input ref="mainSearchInput" type="text" placeholder="¿Qué quieres reproducir?" v-model="mainSearchQuery" />
                    <button v-if="mainSearchQuery" @click="clearMainSearch" class="clear-button"> 
                        <X class="clear-icon" />
                    </button>
                </div>

                <!-- Controles de orden fuera de la búsqueda, formateados como el resto de la interfaz -->
                <div class="search-controls">
                    <label class="sort-label">Ordenar por:</label>
                    <select v-model="sortKey" class="sort-select styled-select" title="Ordenar por">
                        <option value="title">Nombre</option>
                        <option value="album.release_date">Release date</option>
                        <option value="duration_ms">Duración</option>
                    </select>
                    <button class="sort-toggle styled-toggle" @click="toggleSort" :title="sortOrder === 'asc' ? 'Ascendente' : 'Descendente'">{{ sortOrder === 'asc' ? '↑' : '↓' }}</button>
                </div>

                <!-- INICIO: MENÚ DESPLEGABLE DE USUARIO (REEMPLAZA AL BOTÓN HOME) -->
                <div class="user-menu-container" ref="userMenuContainer">
                    <button @click="toggleUserMenu" class="user-menu-button">
                        <User />
                    </button>
                    <transition name="fade">
                        <div v-if="isUserMenuOpen" class="user-dropdown-menu">
                            <ul>
                                <li>
                                    <router-link to="/editarperfil">Perfil</router-link>
                                </li>
                                <li>
                                    <button @click="logout">Cerrar sesión</button>
                                </li>
                            </ul>
                        </div>
                    </transition>
                </div>
                <!-- FIN: MENÚ DESPLEGABLE DE USUARIO -->

            </header>

            <!-- Mostrar solo el detalle de la playlist cuando selectedPlaylist esté activo (reemplaza el contenido principal) -->
            <div v-if="selectedPlaylist">
                <section class="content-section">
                    <div class="album-detail">
                        <button class="close-album" @click="closePlaylist">×</button>
                        <div class="album-header">
                            <div class="album-cover" :style="selectedPlaylist.icon ? { backgroundImage: `url(${selectedPlaylist.icon})` } : {}">
                                <template v-if="!selectedPlaylist.icon">
                                    <!-- small playlist logo inside large cover -->
                                    <svg viewBox="0 0 64 64" width="120" height="120" xmlns="http://www.w3.org/2000/svg">
                                        <rect x="8" y="18" width="48" height="6" rx="3" fill="rgba(255,255,255,0.08)" />
                                        <rect x="8" y="32" width="34" height="6" rx="3" fill="rgba(255,255,255,0.06)" />
                                        <rect x="8" y="46" width="40" height="6" rx="3" fill="rgba(255,255,255,0.04)" />
                                        <polygon points="42,34 42,46 54,40" fill="#1db954" />
                                    </svg>
                                </template>
                            </div>
                                <div class="album-meta">
                                    <div class="meta-info">
                                        <h1 class="playlist-title">{{ selectedPlaylist.title }}</h1>
                                        <p class="meta-sub">{{ (selectedPlaylist.tracks && selectedPlaylist.tracks.length) ? (selectedPlaylist.tracks.length + ' canciones') : '0 canciones' }}</p>
                                        <p class="playlist-description">{{ selectedPlaylist.description || '' }}</p>
                                    </div>
                                    <div class="meta-actions">
                                        <button class="action-button play-album" @click="playAlbum(selectedPlaylist)">Play</button>
                                        <button class="action-button delete-playlist" @click="deletePlaylist(selectedPlaylist._id)">Eliminar playlist</button>
                                    </div>
                                </div>
                        </div>
                        <div class="album-tracks">
                            <div class="tracks-table-wrap">
                                <table class="tracks-table">
                                <thead>
                                    <tr>
                                        <th style="width:40px">#</th>
                                        <th>Título</th>
                                        <th style="width:140px">Duración</th>
                                        <th style="width:120px">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="(t, idx) in selectedPlaylist.tracks" :key="t.track_id || idx">
                                        <td>{{ idx + 1 }}</td>
                                        <td>
                                            <div class="track-title">{{ (trackMeta(t).title) }}</div>
                                            <div class="track-artists">
                                                <span v-if="trackMeta(t).artists && trackMeta(t).artists.length">{{ formatArtists(trackMeta(t).artists) }}</span>
                                                <span v-else>Sin artista</span>
                                                <!-- Removed 'Agregado por' display to avoid showing raw user IDs -->
                                            </div>
                                        </td>
                                        <td class="track-duration">{{ formatDuration(trackMeta(t).duration_ms) }}</td>
                                        <td>
                                            <div class="track-actions">
                                                <button class="icon-button" @click.prevent="playTrack(t)">
                                                    <Play class="icon-small" />
                                                </button>
                                                <button class="icon-button like-button" :class="{ liked: liked[t.track_id] }" @click.prevent="toggleLike(t.track_id)">
                                                    <Heart class="icon-small" />
                                                </button>
                                                <div class="more-wrapper">
                                                    <button class="icon-button more-button" @click.prevent="openMoreMenu(t, $event)">
                                                        <MoreHorizontal class="icon-small" />
                                                    </button>
                                                    <div v-if="openMoreMenuFor === (t._id || t.track_id || JSON.stringify(t))" class="more-menu" :style="moreMenuStyle">
                                                        <!-- If viewing Favorites (pseudo-playlist), allow adding to other playlists but don't show 'Eliminar de la playlist' -->
                                                        <template v-if="selectedPlaylist && selectedPlaylist.__isFavorite">
                                                            <button class="menu-item" @click.prevent="openPlaylistChooserFor(t)">Agregar a playlist</button>
                                                            <div v-if="showPlaylistChooserFor === (t._id || t.track_id || JSON.stringify(t))" class="playlist-chooser">
                                                                <div class="chooser-list">
                                                                    <div v-if="!playlists || playlists.length === 0" class="menu-item">No tienes playlists</div>
                                                                    <button v-for="pl in playlists" :key="pl._id" class="menu-item" @click.prevent="addToPlaylist(t, pl._id)">{{ pl.title }}</button>
                                                                </div>
                                                            </div>
                                                            <button class="menu-item" @click.prevent="addToQueue(t)">Agregar a la cola</button>
                                                        </template>
                                                        <!-- If viewing a normal playlist, allow removal but not 'Agregar a playlist' (it's redundant) -->
                                                        <template v-else>
                                                            <button class="menu-item" @click.prevent="removeFromPlaylist(t)">Eliminar de la playlist</button>
                                                            <button class="menu-item" @click.prevent="addToQueue(t)">Agregar a la cola</button>
                                                        </template>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
            <!-- Mostrar solo el detalle del álbum cuando selectedAlbum esté activo (reemplaza el contenido principal) -->
            <div v-else-if="selectedAlbum">
                <section class="content-section">
                    <div class="album-detail">
                        <button class="close-album" @click="closeAlbum">×</button>
                        <div class="album-header">
                            <div class="album-cover" :style="selectedAlbum.album.image ? { backgroundImage: `url(${selectedAlbum.album.image})` } : {}">
                                <template v-if="!selectedAlbum.album.image">
                                    <svg class="disc-icon-large" viewBox="0 0 24 24" width="120" height="120" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <circle cx="12" cy="12" r="9" stroke="rgba(255,255,255,0.12)" stroke-width="2" />
                                        <circle cx="12" cy="12" r="3" fill="rgba(255,255,255,0.18)" />
                                    </svg>
                                </template>
                            </div>
                            <div class="album-meta">
                                <h1>{{ selectedAlbum.album.title }}</h1>
                                <p class="meta-sub">{{ selectedAlbum.tracks.length }} canciones</p>
                                <button class="play-album" @click="playAlbum(selectedAlbum)">Play</button>
                            </div>
                        </div>
                        <div class="album-tracks">
                            <table class="tracks-table">
                                <thead>
                                    <tr>
                                        <th style="width:40px">#</th>
                                        <th>Título</th>
                                        <th style="width:140px">Duración</th>
                                        <th style="width:120px">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="(t, idx) in selectedAlbum.tracks" :key="t._id || idx">
                                        <td>{{ idx + 1 }}</td>
                                        <td>
                                            <div class="track-title">{{ t.title }}</div>
                                            <div class="track-artists">{{ formatArtists(t.artists) }}</div>
                                        </td>
                                        <td class="track-duration">{{ formatDuration(t.duration_ms) }}</td>
                                        <td>
                                            <div class="track-actions">
                                                <button class="icon-button" @click.prevent="playTrack(t)">
                                                    <Play class="icon-small" />
                                                </button>
                                                <button class="icon-button like-button" :class="{ liked: liked[t._id] }" @click.prevent="toggleLike(t._id)">
                                                    <Heart class="icon-small" />
                                                </button>
                                                <div class="more-wrapper">
                                                    <button class="icon-button more-button" @click.prevent="openMoreMenu(t, $event)">
                                                        <MoreHorizontal class="icon-small" />
                                                    </button>
                                                    <div v-if="openMoreMenuFor === (t._id || t.track_id || JSON.stringify(t))" class="more-menu" :style="moreMenuStyle">
                                                        <button class="menu-item" @click.prevent="openPlaylistChooserFor(t)">Agregar a playlist</button>
                                                        <div v-if="showPlaylistChooserFor === (t._id || t.track_id || JSON.stringify(t))" class="playlist-chooser">
                                                            <div class="chooser-list">
                                                                <div v-if="!playlists || playlists.length === 0" class="menu-item">No tienes playlists</div>
                                                                <button v-for="pl in playlists" :key="pl._id" class="menu-item" @click.prevent="addToPlaylist(t, pl._id)">{{ pl.title }}</button>
                                                            </div>
                                                        </div>
                                                        <button class="menu-item" @click.prevent="addToQueue(t)">Agregar a la cola</button>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>
            </div>
            <div v-else>
                <!-- AÑADIDO: Contenedor para la vista por defecto (sin búsqueda) -->
                <div v-if="!mainSearchQuery">
                    <section class="content-section">
                        <h2>Catálogo completo</h2>
                        <div class="catalog-list">
                                <ul class="catalog-items">
                            	<li v-for="track in displayedCatalog" :key="track._id" class="catalog-item">
                                    <div class="catalog-item-left">
                                        <div class="catalog-thumb" :style="track.album && track.album.image ? { backgroundImage: `url(${track.album.image})` } : {}">
                                            <button class="thumb-play" @click.prevent="playTrack(track)">
                                                <Play class="thumb-play-icon" />
                                            </button>
                                        </div>
                                        <div>
                                            <strong class="catalog-title">{{ track.title }}</strong>
                                            <div class="catalog-artists">{{ formatArtists(track.artists) }}</div>
                                        </div>
                                    </div>
                                    <div class="catalog-item-right">
                                        <div class="catalog-actions">
                                            <button class="icon-button like-button" :class="{ liked: liked[track._id] }" @click.prevent="toggleLike(track._id)">
                                                <Heart class="icon-heart" />
                                            </button>
                                            <span class="catalog-duration">{{ formatDuration(track.duration_ms) }}</span>
                                            <div class="more-wrapper">
                                                    <button class="icon-button more-button" @click.prevent="openMoreMenu(track, $event)">
                                                    <MoreHorizontal class="icon-more" />
                                                </button>
                                                <div v-if="openMoreMenuFor === (track._id || track.track_id || JSON.stringify(track))" class="more-menu" :style="moreMenuStyle">
                                                    <button class="menu-item" @click.prevent="openPlaylistChooserFor(track)">Agregar a playlist</button>
                                                    <div v-if="showPlaylistChooserFor === (track._id || track.track_id || JSON.stringify(track))" class="playlist-chooser">
                                                            <div v-if="!playlists || playlists.length === 0" class="menu-item">No tienes playlists</div>
                                                            <button v-for="pl in playlists" :key="pl._id" class="menu-item" @click.prevent="addToPlaylist(track, pl._id)">{{ pl.title }}</button>
                                                        </div>
                                                    <button class="menu-item" @click.prevent="addToQueue(track)">Agregar a la cola</button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </section>
                </div>

                <!-- AÑADIDO: Contenedor para los resultados de búsqueda -->
                <div v-else class="search-results-container">
                    <h2>Resultados</h2>

                    <!-- Sección de Canciones -->
                    <section class="content-section songs-section">
                        <h3>Canciones</h3>
                        <div class="catalog-list">
                            <ul class="catalog-items">
                                <li v-for="track in sortedListByKey(searchSongs)" :key="track._id" class="catalog-item">
                                    <div class="catalog-item-left">
                                        <div class="catalog-thumb" :style="track.album && track.album.image ? { backgroundImage: `url(${track.album.image})` } : {}">
                                            <button class="thumb-play" @click.prevent="playTrack(track)">
                                                <Play class="thumb-play-icon" />
                                            </button>
                                        </div>
                                        <div>
                                            <strong class="catalog-title">{{ track.title }}</strong>
                                            <div class="catalog-artists">{{ formatArtists(track.artists) }}</div>
                                        </div>
                                    </div>
                                    <div class="catalog-item-right">
                                        <div class="catalog-actions">
                                            <button class="icon-button like-button" :class="{ liked: liked[track._id] }" @click.prevent="toggleLike(track._id)">
                                                <Heart class="icon-heart" />
                                            </button>
                                            <span class="catalog-duration">{{ formatDuration(track.duration_ms) }}</span>
                                            <div class="more-wrapper">
                                                    <button class="icon-button more-button" @click.prevent="openMoreMenu(track, $event)">
                                                    <MoreHorizontal class="icon-more" />
                                                </button>
                                                    <div v-if="openMoreMenuFor === (track._id || track.track_id || JSON.stringify(track))" class="more-menu" :style="moreMenuStyle">
                                                    <button class="menu-item" @click.prevent="openPlaylistChooserFor(track)">Agregar a playlist</button>
                                                    <div v-if="showPlaylistChooserFor === (track._id || track.track_id || JSON.stringify(track))" class="playlist-chooser">
                                                        <div v-if="!playlists || playlists.length === 0" class="menu-item">No tienes playlists</div>
                                                        <button v-for="pl in playlists" :key="pl._id" class="menu-item" @click.prevent="addToPlaylist(track, pl._id)">{{ pl.title }}</button>
                                                    </div>
                                                    <button class="menu-item" @click.prevent="addToQueue(track)">Agregar a la cola</button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </section>

                    <!-- Sección de Artistas (fila horizontal desplazable) -->
                    <section class="content-section artists-section">
                        <h3>Artistas</h3>
                        <div class="artists-controls">
                            <button class="artists-nav left" @click.prevent="scrollArtists('left')">‹</button>
                            <div class="artists-row" ref="artistsRow">
                                <div v-for="artistEntry in searchArtists" :key="artistEntry.name" class="card artist-card" @click.stop="openArtist(artistEntry)">
                                    <div class="artist-icon">
                                        <User />
                                    </div>
                                    <div class="card-title artist-title" :title="artistEntry.name">{{ artistEntry.name }}</div>
                                    <div class="card-subtitle artist-subtitle">{{ artistEntry.tracks.length }} canciones</div>
                                </div>
                            </div>
                            <button class="artists-nav right" @click.prevent="scrollArtists('right')">›</button>
                        </div>
                    </section>

                    <!-- Sección de Álbumes -->
                    <section class="content-section albums-section">
                        <h3>Álbumes</h3>
                        <div class="grid-container">
                            <div v-for="albumEntry in searchAlbums" :key="albumEntry.album.title" class="card album-card" @click.stop="openAlbum(albumEntry)">
                                <div class="card-image" :style="albumEntry.album.image ? { backgroundImage: `url(${albumEntry.album.image})` } : {}">
                                    <template v-if="!albumEntry.album.image">
                                        <!-- SVG de disco sencillo -->
                                        <svg class="disc-icon" viewBox="0 0 24 24" width="72" height="72" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <circle cx="12" cy="12" r="9" stroke="rgba(255,255,255,0.12)" stroke-width="2" />
                                            <circle cx="12" cy="12" r="3" fill="rgba(255,255,255,0.18)" />
                                        </svg>
                                    </template>
                                </div>
                                <div class="card-title album-title" :title="albumEntry.album.title">{{ albumEntry.album.title }}</div>
                                <div class="card-subtitle album-subtitle">{{ albumEntry.tracks.length }} canciones</div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>

        </main>
        <!-- FIN: CONTENIDO PRINCIPAL (MAIN CONTENT) -->

        <!-- INICIO: REPRODUCTOR (PLAYER BAR) -->
        <footer class="player-bar">
            <!-- left: playback controls -->
                <div class="player-controls left-controls">
                <SkipBack class="control-icon" @click.prevent="prevInQueue" />
                <button class="play-button" @click.prevent="playback.running ? pausePlayback() : startPlayback()">
                    <!-- Inline SVGs used to avoid external CSS overrides; explicit white stroke/fill -->
                    <svg v-if="playback.running" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" style="stroke:#fff; fill:#fff;">
                        <!-- Pause icon: two rounded rectangles -->
                        <rect x="5" y="4" width="4" height="16" rx="1" />
                        <rect x="15" y="4" width="4" height="16" rx="1" />
                    </svg>
                    <svg v-else viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" style="stroke:#fff; fill:#fff;">
                        <!-- Play icon: triangle -->
                        <path d="M7 5v14l11-7z" />
                    </svg>
                </button>
                <SkipForward class="control-icon" @click.prevent="nextInQueue" />
            </div>

            <!-- center: title above, progress bar, times below -->
            <div class="player-center">
                <div class="progress-title">{{ (nowPlayingTrack() && nowPlayingTrack().title) ? nowPlayingTrack().title : '' }}</div>
                <div class="progress-bar center-bar">
                    <div class="bar" ref="progressBar" @click.prevent.stop="seekToEvent" @mousedown.prevent="startSeek" @touchstart.prevent="startSeek">
                        <div class="progress" :style="{ width: (playback.durationMs > 0 ? Math.min(100, (playback.elapsedMs / playback.durationMs) * 100) : 0) + '%' }"></div>
                        <div class="progress-handle" :style="{ left: (playback.durationMs > 0 ? Math.min(100, (playback.elapsedMs / playback.durationMs) * 100) : 0) + '%' }" @mousedown.prevent.stop="startSeek" @touchstart.prevent.stop="startSeek"></div>
                    </div>
                </div>
                <div class="progress-times">
                    <div class="elapsed">{{ playback && playback.durationMs ? formatDuration(playback.elapsedMs) : (nowPlayingTrack() ? formatDuration(nowPlayingTrack().duration_ms || 0) : '0:00') }}</div>
                    <div class="total">{{ playback && playback.durationMs ? formatDuration(playback.durationMs) : (nowPlayingTrack() && nowPlayingTrack().duration_ms ? formatDuration(nowPlayingTrack().duration_ms) : '0:00') }}</div>
                </div>
            </div>

            <!-- right: queue, mute and volume -->
            <div class="player-options right-options">
                <div class="queue-container" ref="queueContainer">
                    <button class="icon-small-btn queue-button" @click.prevent="toggleQueue" :title="'Cola'">
                        <ListMusic class="control-icon" />
                    </button>
                    <transition name="fade">
                        <div v-if="isQueueOpen" class="queue-popover">
                            <div class="queue-header">Cola de reproducción</div>
                            <div class="queue-list">
                                <div v-if="!queueItems" class="queue-loading">Cargando...</div>
                                <div v-else-if="(Array.isArray(queueItems) && queueItems.length === 0) && !(currentQueue && currentQueue.current_track) && !(currentQueue && Array.isArray(currentQueue.history) && currentQueue.history.length > 0)" class="queue-empty">Cola vacía</div>

                                <ul>
                                    <li v-for="(item, idx) in combinedQueueList" :key="idx" class="queue-item" :class="{ 'current-item': item.type === 'current', 'history-item': item.type === 'history' }">
                                        <div class="q-left">
                                            <div class="q-thumb" :style="resolveQueueThumbStyle(item.type === 'history' ? (item.value && item.value.track_id) : item.value)">
                                                <button class="q-thumb-play" :class="{ 'next': item.type === 'current' }" @click.prevent="handlePlayClick(item)">
                                                    <Play :class="['thumb-play-icon', { 'next-play': item.type === 'current' }]" />
                                                </button>
                                            </div>
                                        </div>
                                        <div class="q-meta">
                                            <div class="q-title">{{ resolveQueueTrack(item.type === 'history' ? item.value.track_id : item.value).title || (item.type === 'history' ? item.value.track_id : item.value) || 'Sin título' }}</div>
                                            <div class="q-sub">{{ formatArtists(resolveQueueTrack(item.type === 'history' ? item.value.track_id : item.value).artists || []) }} • {{ formatDuration(resolveQueueTrack(item.type === 'history' ? item.value.track_id : item.value).duration_ms) }}</div>
                                        </div>
                                        <div class="q-actions">
                                            <button class="icon-small-btn remove-queue" @click.prevent="removeItem(item)" :title="item.type === 'history' ? 'Eliminar del historial' : (item.type === 'current' ? 'Eliminar current' : 'Eliminar de la cola')">
                                                <Trash class="trash-icon" />
                                            </button>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </transition>
                </div>
                <button class="icon-small-btn volume-toggle" @click.prevent="toggleMute" :title="muted ? 'Activar sonido' : 'Silenciar'">
                    <component :is="muted ? 'VolumeX' : 'Volume2'" class="control-icon" />
                </button>
                <div class="volume-bar" ref="volumeBar" @mousedown.prevent="startDrag" @touchstart.prevent="startDrag" @click.stop="setVolumeFromEvent">
                    <div class="volume-level" :style="{ width: (muted ? 0 : (volume * 100) + '%') }"></div>
                    <div class="volume-handle" @mousedown.prevent="startDrag" @touchstart.prevent="startDrag" :style="{ left: (muted ? '0%' : (volume * 100) + '%') }"></div>
                </div>
            </div>
        </footer>
        <!-- FIN: REPRODUCTOR (PLAYER BAR) -->
    </div>
    <!-- Modal para crear playlist -->
    <div v-if="showCreateModal" class="modal-backdrop">
        <div class="modal">
            <h3>Crear nueva playlist</h3>
            <label>Título</label>
            <input v-model="newPlaylist.title" placeholder="Título de la playlist" />
            <label>Descripción</label>
            <textarea v-model="newPlaylist.description" placeholder="Descripción (opcional)"></textarea>
            <div class="modal-actions">
                <button @click="closeCreateModal">Cancelar</button>
                <button @click="createPlaylist">Crear</button>
            </div>
        </div>
    </div>
</template>

<script>
import {
    // Íconos de la barra lateral
    User, BookCopy, Search, X,
    // Íconos del reproductor
    SkipBack, Play, Pause, SkipForward, ListMusic, Volume2, VolumeX,
    // iconos adicionales
    Heart, MoreHorizontal, Trash
} from 'lucide-vue-next';

export default {
    name: 'inicioGeneral',
    components: {
        User, BookCopy, Search, X,
    SkipBack, Play, Pause, SkipForward, ListMusic, Volume2, VolumeX,
        Heart, MoreHorizontal, Trash
    },
    data() {
        return {
            isSidebarCollapsed: false,
            librarySearchQuery: '',
            mainSearchQuery: '',
            isUserMenuOpen: false,

            activeLibraryFilter: 'Playlists',
            libraryFilters: ['Playlists'],

            allLibraryItems: [
                { id: 1, title: 'Tus me gusta', subtitle: '429 canciones', image: 'https://t.scdn.co/images/3099b3803ad9496896c43f2210d6b8de.png', type: 'Playlists' },
                { id: 3, title: '9Lana Complete Collection', subtitle: 'Playlist • 9Lana', image: 'https://i.scdn.co/image/ab67706c0000da84523447936214ed037d80016e', type: 'Playlists' },
                { id: 7, title: 'Anime Openings Y Endings', subtitle: 'Playlist • Putupau', image: 'https://i.scdn.co/image/ab67706c0000da84e7159d332b5f6368b6b105a6', type: 'Playlists' },
            ],

            username: 'SiriusW',
            catalog: [],
            liked: {},
            favorites: null,
            playlists: [],
            // queue state
            isQueueOpen: false,
            queueItems: null,
            currentQueue: { current_track: null, up_next: [], history: [] },
            showCreateModal: false,
            newPlaylist: { title: '', description: '' },
            sortKey: 'title',
            sortOrder: 'asc',
            madeForYou: [
                { title: '', artists: 'Ado, Mrs. GREEN APPLE...', color: '#008080' },
                { title: '', artists: 'LiSA, Creepy Nuts...', color: '#cd5c5c' },
                { title: '', artists: 'Cartel De Santa, Babo...', color: '#b22222' },
            ],
            recent: [
                { title: 'Sonido contemporáneo', subtitle: '', color: '#4682b4' },
                { title: 'A mega Anime hits mix!', subtitle: '', color: '#2e8b57' },
                { title: 'Arcane Official Playlist', subtitle: 'Every legend has a beginning.', color: '#1e3a4c', image: 'https://i.scdn.co/image/ab67706f00000002891f7a68555095b871c8b356' },
            ]
            ,
            selectedAlbum: null,
            selectedPlaylist: null,
            // volume controls
            volume: 1.0,
            muted: false,
            _isDraggingVolume: false
            ,
            // more menu state
            openMoreMenuFor: null,
            currentMoreTrack: null
            ,
            showPlaylistChooserFor: null
            ,
            playlistSearch: '',
            // inline style object applied to the more-menu when opened (fixed positioning)
            moreMenuStyle: null
            ,
            // playback timer
            playback: {
                running: false,
                elapsedMs: 0,
                durationMs: 0,
                _intervalId: null
            }
            ,
            // seeking state (internal)
            _isSeeking: false
        };
    },
    computed: {
        chooserPlaylists() {
            const q = (this.playlistSearch || '').toString().trim().toLowerCase();
            if (!Array.isArray(this.playlists)) return [];
            if (!q) return this.playlists;
            return this.playlists.filter(p => (p.title || '').toLowerCase().includes(q));
        },
    },
    computed: {
        // Filtra los items de la LIBRERÍA
        filteredLibraryItems() {
            let categoryFiltered = this.allLibraryItems.filter(item => item.type === this.activeLibraryFilter);
            const searchQuery = this.librarySearchQuery.trim().toLowerCase();

            if (!searchQuery) {
                return categoryFiltered;
            }
            return categoryFiltered.filter(item =>
                item.title.toLowerCase().includes(searchQuery) ||
                item.subtitle.toLowerCase().includes(searchQuery)
            );
        },
        // Combina favorites + playlists y filtra por librarySearchQuery cuando se está en Playlists
        filteredPlaylists() {
            const q = (this.librarySearchQuery || '').trim().toLowerCase();
            let items = [];
            if (this.favorites) {
                items.push({
                    _id: this.favorites._id || 'fav',
                    title: 'Tus favoritos',
                    tracks: this.favorites.tracks || [],
                    __isFavorite: true
                });
            }
            if (Array.isArray(this.playlists)) items = items.concat(this.playlists || []);
            if (!q) return items;
            return items.filter(it => {
                const title = (it.title || '').toString().toLowerCase();
                const subtitle = (it.tracks && it.tracks.length) ? (it.tracks.length + ' canciones') : '';
                return title.includes(q) || subtitle.includes(q);
            });
        },
        hasUserId() {
            try {
                return !!localStorage.getItem('musicfy_user_id');
            } catch (e) {
                return false;
            }
        },
        // Filtra los resultados de la BÚSQUEDA PRINCIPAL
        mainSearchResults() {
            const searchQuery = this.mainSearchQuery.trim().toLowerCase();
            if (!searchQuery) {
                return [];
            }
            return this.allLibraryItems.filter(item =>
                item.title.toLowerCase().includes(searchQuery) ||
                item.subtitle.toLowerCase().includes(searchQuery)
            );
        }
        ,

        // Catalog filtered + sorted según la búsqueda principal
        displayedCatalog() {
            const q = this.mainSearchQuery.trim().toLowerCase();
            let list = Array.isArray(this.catalog) ? [...this.catalog] : [];

            if (q) {
                list = list.filter(t => {
                    const title = (t.title || '').toString().toLowerCase();
                    const artists = (t.artists || []).map(a => a.name).join(' ').toLowerCase();
                    return title.includes(q) || artists.includes(q);
                });
            }

            const key = this.sortKey;
            const order = this.sortOrder === 'asc' ? 1 : -1;

            list.sort((a, b) => {
                const get = (obj, path) => path.split('.').reduce((s, p) => (s && s[p] !== undefined) ? s[p] : null, obj);
                const va = get(a, key);
                const vb = get(b, key);
                if (va == null && vb == null) return 0;
                if (va == null) return -1 * order;
                if (vb == null) return 1 * order;
                if (typeof va === 'string' && typeof vb === 'string') return va.localeCompare(vb) * order;
                return (va > vb ? 1 : va < vb ? -1 : 0) * order;
            });

            return list;
        },
        // Devuelve las canciones que coinciden con la búsqueda principal (filtra por title o album.title)
        searchSongs() {
            const q = this.mainSearchQuery.trim().toLowerCase();
            if (!q) return [];
            const list = Array.isArray(this.catalog) ? [...this.catalog] : [];
            return list.filter(t => {
                const title = (t.title || '').toString().toLowerCase();
                const albumTitle = (t.album && t.album.title) ? t.album.title.toString().toLowerCase() : '';
                return title.includes(q) || albumTitle.includes(q);
            });
        },
        // Agrupa por álbum: devolver array de álbumes únicos que coinciden con la búsqueda (basado en album.title)
        searchAlbums() {
            const q = this.mainSearchQuery.trim().toLowerCase();
            if (!q) return [];
            const list = Array.isArray(this.catalog) ? [...this.catalog] : [];
            const albumsMap = {};
            list.forEach(t => {
                const album = t.album || null;
                if (!album || !album.title) return;
                const title = album.title.toString();
                if (title.toLowerCase().includes(q)) {
                    if (!albumsMap[title]) {
                        albumsMap[title] = { album, tracks: [] };
                    }
                    albumsMap[title].tracks.push(t);
                }
            });
            // Ordenar los álbumes por release_date si existe, o por título
            const albums = Object.values(albumsMap);
            const order = this.sortOrder === 'asc' ? 1 : -1;
            albums.sort((a, b) => {
                const ra = a.album.release_date ? new Date(a.album.release_date).getTime() : null;
                const rb = b.album.release_date ? new Date(b.album.release_date).getTime() : null;
                if (ra != null && rb != null) return (ra - rb) * order;
                if (ra != null && rb == null) return -1 * order;
                if (ra == null && rb != null) return 1 * order;
                return a.album.title.localeCompare(b.album.title) * order;
            });
            return albums;
        },
        // Agrupa por artista: devolver array de artistas únicos que coinciden con la búsqueda (basado en artists[].name)
        searchArtists() {
            const q = this.mainSearchQuery.trim().toLowerCase();
            if (!q) return [];
            const list = Array.isArray(this.catalog) ? [...this.catalog] : [];
            const artistsMap = {};
            list.forEach(t => {
                const artists = t.artists || [];
                artists.forEach(a => {
                    const name = (a.name || '').toString();
                    if (!name) return;
                    if (name.toLowerCase().includes(q)) {
                        if (!artistsMap[name]) {
                            artistsMap[name] = { name, tracks: [] };
                        }
                        artistsMap[name].tracks.push(t);
                    }
                });
            });
            const artists = Object.values(artistsMap);
            // ordenar por nombre
            artists.sort((a, b) => a.name.localeCompare(b.name));
            return artists;
        },
        // helper: ordenar una lista con la misma lógica usada por displayedCatalog
        sortedListByKey() {
            return (list) => {
                const key = this.sortKey;
                const order = this.sortOrder === 'asc' ? 1 : -1;
                const get = (obj, path) => path.split('.').reduce((s, p) => (s && s[p] !== undefined) ? s[p] : null, obj);
                const arr = Array.isArray(list) ? [...list] : [];
                arr.sort((a, b) => {
                    const va = get(a, key);
                    const vb = get(b, key);
                    if (va == null && vb == null) return 0;
                    if (va == null) return -1 * order;
                    if (vb == null) return 1 * order;
                    if (typeof va === 'string' && typeof vb === 'string') return va.localeCompare(vb) * order;
                    return (va > vb ? 1 : va < vb ? -1 : 0) * order;
                });
                return arr;
            };
        },
        combinedQueueList() {
            const out = [];
            // up_next go above current, displayed bottom->top (reverse array so newest appear at top)
            if (Array.isArray(this.queueItems) && this.queueItems.length > 0) {
                const ups = [...this.queueItems].slice().reverse();
                for (const q of ups) out.push({ type: 'up', value: q });
            }
            // current in the middle
            if (this.currentQueue && this.currentQueue.current_track) {
                out.push({ type: 'current', value: this.currentQueue.current_track });
            }
            // history below current: render server order (most recent first) top-to-bottom
            if (this.currentQueue && Array.isArray(this.currentQueue.history) && this.currentQueue.history.length > 0) {
                for (const h of this.currentQueue.history) out.push({ type: 'history', value: h });
            }
            return out;
        }
    },
    methods: {
        toggleSidebar() {
            this.isSidebarCollapsed = !this.isSidebarCollapsed;
        },
        // The aside search is always visible when the sidebar is expanded.
        clearLibrarySearch() {
            this.selectedAlbum = null;
            this.librarySearchQuery = '';
            this.$refs.librarySearchInput.focus();
        },
        clearMainSearch() {
            this.selectedAlbum = null;
            this.mainSearchQuery = '';
            this.$refs.mainSearchInput.focus();
        },
        setLibraryFilter(filter) {
            this.selectedAlbum = null;
            this.activeLibraryFilter = filter;
        },
        logout() {
            console.log('Cerrando sesión...');
            router.push('/login');
            this.isUserMenuOpen = false;
            // Aquí iría la lógica real de logout (limpiar token, redirigir, etc.)
            // this.$router.push('/login');
        },
        toggleUserMenu() {
            // Check if user id is present in localStorage (set at login)
            const uid = localStorage.getItem('musicfy_user_id');
            if (!uid) {
                // not logged in -> go to login
                this.$router.push('/login');
                return;
            }
            this.isUserMenuOpen = !this.isUserMenuOpen;
        },
        toggleQueue() {
            const uid = localStorage.getItem('musicfy_user_id');
            if (!uid) {
                // redirect to login if no user
                this.$router.push('/login');
                return;
            }
            this.isQueueOpen = !this.isQueueOpen;
            if (this.isQueueOpen) {
                this.fetchQueue();
            }
        },
        async fetchQueue() {
            try {
                const userId = localStorage.getItem('musicfy_user_id');
                if (!userId) {
                    this.queueItems = [];
                    return;
                }
                this.queueItems = null; // loading
                const apiBase = window.location.hostname === 'localhost' ? `${window.location.protocol}//${window.location.hostname}:3000` : '';
                const url = `${apiBase}/api/getQueue/${userId}`;
                const resp = await fetch(url);
                const data = await resp.json().catch(() => null);
                if (resp.ok && data && data.queue) {
                    // support both older format (queue as array) and full queue document
                    if (Array.isArray(data.queue)) {
                        // older response: array == up_next
                        this.queueItems = data.queue || [];
                        this.currentQueue = { current_track: null, up_next: data.queue || [], history: [] };
                    } else if (data.queue && typeof data.queue === 'object') {
                        // new: full queue document
                        this.currentQueue = data.queue;
                        this.queueItems = Array.isArray(data.queue.up_next) ? data.queue.up_next : [];
                    } else {
                        this.queueItems = [];
                        this.currentQueue = { current_track: null, up_next: [], history: [] };
                    }
                } else {
                    console.warn('No se obtuvo queue', resp.status, data);
                    this.queueItems = [];
                    this.currentQueue = { current_track: null, up_next: [], history: [] };
                }
            } catch (err) {
                console.error('Error fetchQueue', err);
                this.queueItems = [];
            }
        },
        resolveQueueTrack(q) {
            // q can be a string id, an object with variants, or a full track object
            if (!q) return {};
            // if q looks like a full track object with title, return as-is
            if (typeof q === 'object' && (q.title || q.duration_ms || q.artists)) return q;
            // extract id candidates
            const idCandidates = [];
            if (typeof q === 'string') idCandidates.push(q);
            if (typeof q === 'object') {
                if (q._id) idCandidates.push(q._id);
                if (q.track_id) idCandidates.push(q.track_id);
                if (q.id) idCandidates.push(q.id);
            }
            if (Array.isArray(this.catalog)) {
                for (const id of idCandidates) {
                    const found = this.catalog.find(c => c && (c._id === id || c.track_id === id || c.id === id));
                    if (found) return found;
                }
            }
            // fallback: if q is object with id-like fields but not found in catalog, return q
            return (typeof q === 'object') ? q : { track_id: q };
        },
        resolveQueueThumbStyle(q) {
            const t = this.resolveQueueTrack(q);
            return (t && t.album && t.album.image) ? { backgroundImage: `url(${t.album.image})` } : {};
        },
        nowPlayingTrack() {
            try {
                // Prefer the explicit current_track stored server-side
                if (this.currentQueue && this.currentQueue.current_track) {
                    return this.resolveQueueTrack(this.currentQueue.current_track);
                }
                // fallback to the first up_next item
                if (!Array.isArray(this.queueItems) || this.queueItems.length === 0) return null;
                return this.resolveQueueTrack(this.queueItems[0]);
            } catch (e) { return null; }
        },
        canonicalIdOfEntry(q) {
            if (!q) return null;
            if (typeof q === 'string') return String(q);
            if (typeof q === 'object') return String(q._id || q.track_id || q.id || '');
            return null;
        },
        isQueueItemNext(q) {
            // Consider up_next ordered array: next to play is the first element (index 0)
            try {
                if (!Array.isArray(this.queueItems)) return false;
                if (this.queueItems.length === 0) return false;
                const first = this.queueItems[0];
                const a = this.canonicalIdOfEntry(first);
                const b = this.canonicalIdOfEntry(q);
                return a && b && String(a) === String(b);
            } catch (e) {
                return false;
            }
        },
        async removeFromQueue(track) {
            try {
                const userId = localStorage.getItem('musicfy_user_id');
                if (!userId) { this.$router.push('/login'); return; }
                // determine track id to remove
                const trackId = track && (track._id || track.track_id || track.id) ? (track._id || track.track_id || track.id) : null;
                if (!trackId) return;
                const apiBase = window.location.hostname === 'localhost' ? `${window.location.protocol}//${window.location.hostname}:3000` : '';
                const url = `${apiBase}/api/queue/${encodeURIComponent(userId)}/remove`;
                const resp = await fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ track_id: trackId }) });
                const data = await resp.json().catch(() => null);
                if (resp.ok) {
                    await this.fetchQueue();
                } else {
                    console.warn('removeFromQueue failed', data);
                }
            } catch (err) {
                console.error('Error removeFromQueue', err);
            }
        },
        async removeHistory(h) {
            try {
                const userId = localStorage.getItem('musicfy_user_id');
                if (!userId) { this.$router.push('/login'); return; }
                const trackId = h && (h.track_id || h._id || h.id) ? (h.track_id || h._id || h.id) : null;
                if (!trackId) return;
                const apiBase = window.location.hostname === 'localhost' ? `${window.location.protocol}//${window.location.hostname}:3000` : '';
                const url = `${apiBase}/api/queue/${encodeURIComponent(userId)}/history/remove`;
                const resp = await fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ track_id: trackId }) });
                const data = await resp.json().catch(() => null);
                if (resp.ok && data && data.queue) {
                    this.applyQueueUpdate(data.queue);
                } else {
                    console.warn('removeHistory failed', resp.status, data);
                }
            } catch (err) {
                console.error('Error removeHistory', err);
            }
        },

        async removeItem(item) {
            try {
                const userId = localStorage.getItem('musicfy_user_id');
                if (!userId) { this.$router.push('/login'); return; }
                // item: { type: 'current'|'up'|'history', value }
                if (!item || !item.type) return;
                const apiBase = window.location.hostname === 'localhost' ? `${window.location.protocol}//${window.location.hostname}:3000` : '';
                if (item.type === 'current') {
                    const url = `${apiBase}/api/queue/${encodeURIComponent(userId)}/current/remove`;
                    const resp = await fetch(url, { method: 'PUT' });
                    const data = await resp.json().catch(() => null);
                    if (resp.ok && data && data.queue) this.applyQueueUpdate(data.queue);
                } else if (item.type === 'up') {
                    // item.value can be id string or object
                    const trackId = (typeof item.value === 'string') ? item.value : (item.value._id || item.value.track_id || item.value.id);
                    const url = `${apiBase}/api/queue/${encodeURIComponent(userId)}/remove`;
                    const resp = await fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ track_id: trackId }) });
                    const data = await resp.json().catch(() => null);
                    if (resp.ok && data && data.queue) this.applyQueueUpdate(data.queue);
                } else if (item.type === 'history') {
                    const trackId = item.value && (item.value.track_id || item.value._id || item.value.id) ? (item.value.track_id || item.value._id || item.value.id) : null;
                    const url = `${apiBase}/api/queue/${encodeURIComponent(userId)}/history/remove`;
                    const resp = await fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ track_id: trackId }) });
                    const data = await resp.json().catch(() => null);
                    if (resp.ok && data && data.queue) this.applyQueueUpdate(data.queue);
                }
            } catch (err) {
                console.error('Error removeItem', err);
            }
        },

        applyQueueUpdate(queueDoc) {
            try {
                this.currentQueue = queueDoc || { current_track: null, up_next: [], history: [] };
                this.queueItems = Array.isArray(this.currentQueue.up_next) ? this.currentQueue.up_next : [];
            } catch (e) {
                console.error('applyQueueUpdate error', e);
            }
        },

        onVisibilityChange() {
            if (document.visibilityState === 'visible') {
                this.fetchQueue().catch(() => {});
            }
        },
        // Playback timer controls
        _clearPlaybackInterval() {
            if (this.playback._intervalId) {
                clearInterval(this.playback._intervalId);
                this.playback._intervalId = null;
            }
        },
        startPlayback() {
            // start/resume timer
            if (this.playback.running) return;
            this.playback.running = true;
            // step every 250ms for reasonable accuracy
            this._clearPlaybackInterval();
            this.playback._intervalId = setInterval(() => {
                this.playback.elapsedMs += 250;
                if (this.playback.elapsedMs >= this.playback.durationMs && this.playback.durationMs > 0) {
                    // reached end
                    this._clearPlaybackInterval();
                    this.playback.running = false;
                    this.playback.elapsedMs = this.playback.durationMs;
                    // Only advance automatically if there is something in up_next.
                    // If not, stop here; promotion from history should only happen via user delete actions.
                    try {
                        const hasUpNext = Array.isArray(this.queueItems) && this.queueItems.length > 0;
                        if (!hasUpNext) {
                            // nothing to auto-advance to — keep stopped
                            return;
                        }
                        // otherwise advance via API (wrap in async IIFE since this callback is not async)
                        (async () => {
                            try {
                                const userId = localStorage.getItem('musicfy_user_id');
                                if (!userId) return;
                                const apiBase = window.location.hostname === 'localhost' ? `${window.location.protocol}//${window.location.hostname}:3000` : '';
                                const url = `${apiBase}/api/queue/${encodeURIComponent(userId)}/advance`;
                                const resp = await fetch(url, { method: 'PUT' });
                                const data = await resp.json().catch(() => null);
                                if (resp.ok && data && data.queue) this.applyQueueUpdate(data.queue);
                            } catch (e) { console.error('Error advancing queue after playback end', e); }
                        })();
                    } catch (e) { console.error('Error advancing queue after playback end', e); }
                }
            }, 250);
        },
        pausePlayback() {
            this.playback.running = false;
            this._clearPlaybackInterval();
        },
        // Seek helpers
        seekToEvent(evt) {
            try {
                const bar = this.$refs.progressBar;
                if (!bar) return;
                const rect = bar.getBoundingClientRect();
                const clientX = (evt.touches && evt.touches[0]) ? evt.touches[0].clientX : evt.clientX;
                const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
                const newMs = Math.floor((this.playback.durationMs || 0) * pct);
                this.playback.elapsedMs = newMs;
                // if currently running, keep running; otherwise remain paused
                // persist to backend
                this._persistPlaybackPosition(newMs).catch(e => console.error('persist position error', e));
            } catch (e) { console.error('seekToEvent error', e); }
        },
        startSeek(evt) {
            // attach move/end listeners on document to track drag
            this._isSeeking = true;
            this.seekToEvent(evt);
            const moveHandler = (e) => this._isSeeking && this.seekToEvent(e);
            const upHandler = async (e) => {
                this._isSeeking = false;
                document.removeEventListener('mousemove', moveHandler);
                document.removeEventListener('touchmove', moveHandler);
                document.removeEventListener('mouseup', upHandler);
                document.removeEventListener('touchend', upHandler);
                // persist final position
                try {
                    await this._persistPlaybackPosition(this.playback.elapsedMs);
                } catch (err) { console.error('persist final position error', err); }
            };
            document.addEventListener('mousemove', moveHandler);
            document.addEventListener('touchmove', moveHandler, { passive: false });
            document.addEventListener('mouseup', upHandler);
            document.addEventListener('touchend', upHandler);
        },
        async _persistPlaybackPosition(ms) {
            try {
                const userId = localStorage.getItem('musicfy_user_id');
                if (!userId) return;
                const apiBase = window.location.hostname === 'localhost' ? `${window.location.protocol}//${window.location.hostname}:3000` : '';
                const url = `${apiBase}/api/queue/${encodeURIComponent(userId)}/position`;
                await fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ position_ms: Math.max(0, Math.floor(ms || 0)) }) });
            } catch (e) {
                console.error('Error persisting position', e);
            }
        },
        resetPlaybackForCurrent() {
            // reset timer with metadata from current track
            try {
                const current = this.currentQueue && this.currentQueue.current_track ? this.currentQueue.current_track : null;
                if (!current) {
                    this.playback.durationMs = 0;
                    this.playback.elapsedMs = 0;
                    this.pausePlayback();
                    return;
                }
                // resolve metadata from catalog
                const meta = this.resolveQueueTrack(current) || {};
                const dur = meta.duration_ms || 0;
                this.playback.durationMs = dur;
                this.playback.elapsedMs = 0;
                // automatically start playback when a new track appears
                this.startPlayback();
            } catch (e) {
                console.error('resetPlaybackForCurrent error', e);
            }
        },
        toggleSort() {
            this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
        },
        async fetchCatalog() {
            try {
                const apiBase = window.location.hostname === 'localhost' ? `${window.location.protocol}//${window.location.hostname}:3000` : '';
                const url = `${apiBase}/api/getCatalog`;
                const resp = await fetch(url);
                const data = await resp.json().catch(() => null);
                if (resp.ok && data && data.catalog) {
                    this.catalog = data.catalog;
                } else {
                    console.warn('No se obtuvo catálogo o está vacío:', resp.status, data);
                    this.catalog = [];
                }
            } catch (err) {
                console.error('Error fetchCatalog', err);
                this.catalog = [];
            }
        },
        async fetchPlaylists() {
            try {
                const userId = localStorage.getItem('musicfy_user_id');
                const apiBase = window.location.hostname === 'localhost' ? `${window.location.protocol}//${window.location.hostname}:3000` : '';
                const url = `${apiBase}/api/getPlaylists/${encodeURIComponent(userId || '')}`;
                const resp = await fetch(url);
                const data = await resp.json().catch(() => null);
                if (resp.ok && data && data.playlists) {
                    this.playlists = data.playlists;
                } else {
                    console.warn('No se obtuvieron playlists:', resp.status, data);
                    this.playlists = [];
                }
            } catch (err) {
                console.error('Error fetchPlaylists', err);
                this.playlists = [];
            }
        },
        async fetchFavorites() {
            try {
                const userId = localStorage.getItem('musicfy_user_id');
                if (!userId) {
                    this.favorites = null;
                    return;
                }
                const apiBase = window.location.hostname === 'localhost' ? `${window.location.protocol}//${window.location.hostname}:3000` : '';
                const url = `${apiBase}/api/getFavorites`;
                const resp = await fetch(url);
                const data = await resp.json().catch(() => null);
                if (resp.ok && data && data.favorites) {
                    // find favorites document for this user
                    const fav = data.favorites.find(f => f.user_id === userId) || null;
                    this.favorites = fav;
                    // rebuild liked map so UI reflects server state
                    if (fav && Array.isArray(fav.tracks)) {
                        const map = {};
                        // fast lookup set of favorite ids as stored in the DB
                        const favSet = new Set(fav.tracks.map(String));

                        // mark raw ids from favorites
                        for (const tid of fav.tracks) map[String(tid)] = true;

                        // also iterate the catalog: if any track in the catalog has an id variant present in favSet,
                        // mark liked for the catalog's canonical id (use _id when present)
                        if (Array.isArray(this.catalog)) {
                            for (const c of this.catalog) {
                                const variants = [c._id, c.id, c.track_id].filter(Boolean).map(String);
                                const matched = variants.some(v => favSet.has(v));
                                if (matched) {
                                    // prefer canonical _id for mapping in templates
                                    if (c._id) map[c._id] = true;
                                    if (c.id) map[c.id] = true;
                                    if (c.track_id) map[c.track_id] = true;
                                }
                            }
                        }

                        this.liked = map;
                    } else {
                        // clear liked map when no favorites
                        this.liked = {};
                    }
                } else {
                    console.warn('No se obtuvieron favorites:', resp.status, data);
                    this.favorites = null;
                    this.liked = {};
                }
            } catch (err) {
                console.error('Error obteniendo favorites:', err);
                this.favorites = null;
            }
        },
        formatArtists(artists) {
            if (!artists || artists.length === 0) return '';
            return artists.map(a => a.name).join(', ');
        },
        formatDuration(ms) {
            if (!ms) return '0:00';
            const totalSeconds = Math.floor(ms / 1000);
            const minutes = Math.floor(totalSeconds / 60);
            const seconds = totalSeconds % 60;
            return `${minutes}:${String(seconds).padStart(2, '0')}`;
        },
        // Resolve track metadata from catalog by track_id (fallback to minimal object)
        trackMeta(trackEntry) {
            const id = trackEntry && (trackEntry.track_id || trackEntry._id || trackEntry.id);
            if (!id) return { title: id || 'Sin título', artists: [], duration_ms: 0 };
            const found = Array.isArray(this.catalog) ? this.catalog.find(c => (c._id === id || c.track_id === id || c.id === id)) : null;
            if (found) return found;
            // if not found, return a minimal object with track_id as title
            return { title: id, artists: [], duration_ms: 0 };
        },
        async playTrack(track) {
            try {
                const userId = localStorage.getItem('musicfy_user_id');
                if (!userId) { this.$router.push('/login'); return; }
                let trackId = null;
                if (!track) return;
                if (typeof track === 'string') trackId = track;
                else trackId = track._id || track.track_id || track.id || null;
                if (!trackId) return;
                const apiBase = window.location.hostname === 'localhost' ? `${window.location.protocol}//${window.location.hostname}:3000` : '';
                const url = `${apiBase}/api/queue/${encodeURIComponent(userId)}/play`;
                const resp = await fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ track_id: trackId }) });
                const data = await resp.json().catch(() => null);
                if (resp.ok && data && data.queue) {
                    // apply canonical update from server
                    this.applyQueueUpdate(data.queue);
                } else {
                    console.warn('playTrack failed', resp.status, data);
                }
            } catch (err) { console.error('Error playTrack', err); }
        },

        // Called from the queue UI play buttons. Normalizes the item and delegates to playTrack.
        async handlePlayClick(item) {
            try {
                if (!item) return;
                // If clicking the currently playing item, do nothing
                if (item.type === 'current') return;
                let toPlay = null;
                if (item.type === 'up') {
                    // up: value may be id or object
                    toPlay = (typeof item.value === 'string') ? item.value : (item.value._id || item.value.track_id || item.value.id || null);
                } else if (item.type === 'history') {
                    toPlay = item.value && (item.value.track_id || item.value._id || item.value.id) ? (item.value.track_id || item.value._id || item.value.id) : null;
                } else {
                    // fallback: try to extract id
                    toPlay = (item.value && (item.value._id || item.value.track_id || item.value.id)) ? (item.value._id || item.value.track_id || item.value.id) : null;
                }
                if (!toPlay) return;
                await this.playTrack(toPlay);
            } catch (err) {
                console.error('Error handlePlayClick', err);
            }
        },
        // Skip to previous item from history (if exists)
        async prevInQueue() {
            try {
                // if history exists and has at least one entry, play the most recent history item
                if (this.currentQueue && Array.isArray(this.currentQueue.history) && this.currentQueue.history.length > 0) {
                    const last = this.currentQueue.history[0]; // history is most-recent-first
                    const trackId = last && (last.track_id || last._id || last.id) ? (last.track_id || last._id || last.id) : null;
                    if (!trackId) return;
                    // Call the new endpoint that will set the chosen history item as current
                    // and move the previous current into up_next instead of history.
                    const userId = localStorage.getItem('musicfy_user_id');
                    try {
                        const resp = await fetch(`/api/queue/${userId}/play-from-history`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ track_id: trackId })
                        });
                        const body = await resp.json();
                        if (resp.ok && body && body.queue) {
                            this.applyQueueUpdate(body.queue);
                        } else {
                            console.error('play-from-history failed', body);
                        }
                    } catch (err) {
                        console.error('play-from-history error', err);
                    }
                }
            } catch (err) {
                console.error('Error prevInQueue', err);
            }
        },
        // Skip to next up_next item (if exists)
        async nextInQueue() {
            try {
                if (Array.isArray(this.queueItems) && this.queueItems.length > 0) {
                    // next to play is first element of queueItems
                    const next = this.queueItems[0];
                    const trackId = (typeof next === 'string') ? next : (next._id || next.track_id || next.id || null);
                    if (!trackId) return;
                    await this.playTrack(trackId);
                }
            } catch (err) {
                console.error('Error nextInQueue', err);
            }
        },
        toggleLike(trackId) {
            // Optimistically toggle UI
            const current = !!this.liked[trackId];
            this.liked = { ...this.liked, [trackId]: !current };
            // Persist to backend Favorites using new PUT endpoints
            (async () => {
                try {
                    const userId = localStorage.getItem('musicfy_user_id');
                    if (!userId) {
                        this.$router.push('/login');
                        return;
                    }

                    // ensure we have latest favorites object
                    if (!this.favorites || this.favorites.user_id !== userId) {
                        await this.fetchFavorites();
                    }

                    // find track metadata in catalog
                    const trackMeta = Array.isArray(this.catalog) ? this.catalog.find(c => c._id === trackId || c.id === trackId || c.track_id === trackId) : null;
                    const payload = { track_id: trackId, track_meta: trackMeta || null };

                    const apiBase = window.location.hostname === 'localhost' ? `${window.location.protocol}//${window.location.hostname}:3000` : '';
                    if (!current) {
                        // add favorite via PUT
                        const url = `${apiBase}/api/favorites/${encodeURIComponent(userId)}/tracks/add`;
                        const resp = await fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
                        if (!resp.ok) {
                            console.error('Add favorite failed', resp.statusText);
                        }
                    } else {
                        // remove favorite via PUT
                        const url = `${apiBase}/api/favorites/${encodeURIComponent(userId)}/tracks/remove`;
                        const resp = await fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ track_id: trackId }) });
                        if (!resp.ok) {
                            console.error('Remove favorite failed', resp.statusText);
                        }
                    }
                    // refresh favorites state
                    await this.fetchFavorites();
                } catch (err) {
                    console.error('Error toggling favorite', err);
                }
            })();
        },
        openMoreMenu(track, event) {
            if (event && event.stopPropagation) event.stopPropagation();
            const id = (track && (track._id || track.track_id)) ? (track._id || track.track_id) : JSON.stringify(track);
            if (this.openMoreMenuFor === id) {
                this.openMoreMenuFor = null;
                this.currentMoreTrack = null;
                this.moreMenuStyle = null;
                // ensure playlist chooser is cleared when menu is closed
                this.showPlaylistChooserFor = null;
            } else {
                this.openMoreMenuFor = id;
                this.currentMoreTrack = track;
                // compute fixed position for the menu based on the clicked button to avoid clipping
                try {
                    const btn = event && event.currentTarget ? event.currentTarget : (event && event.target ? event.target.closest('.more-button') : null);
                    if (btn) {
                        const rect = btn.getBoundingClientRect();
                        // prefer to open the menu to the left of the button. assume a default menu width
                        const menuWidth = 180; // px (min-width in CSS is 160)
                        let left = Math.round(rect.left - menuWidth - 12); // gap
                        // clamp inside viewport
                        left = Math.max(8, Math.min(left, window.innerWidth - menuWidth - 8));
                        const top = Math.round(rect.top);
                        const style = {
                            position: 'fixed',
                            left: `${left}px`,
                            top: `${top}px`,
                            transform: 'none'
                        };
                        this.moreMenuStyle = style;
                    } else {
                        this.moreMenuStyle = null;
                    }
                } catch (e) {
                    this.moreMenuStyle = null;
                }
            }
        },
        openPlaylistChooserFor(track) {
            const id = (track && (track._id || track.track_id)) ? (track._id || track.track_id) : JSON.stringify(track);
            this.showPlaylistChooserFor = id;
        },
        async addToQueue(track) {
            try {
                const userId = localStorage.getItem('musicfy_user_id');
                if (!userId) { this.$router.push('/login'); return; }
                const apiBase = window.location.hostname === 'localhost' ? `${window.location.protocol}//${window.location.hostname}:3000` : '';
                // Use PUT to modify the queue resource
                const url = `${apiBase}/api/queue/${userId}/add`;
                // send only track_id to keep queue entries compact
                const trackId = track && (track._id || track.track_id || track.id) ? (track._id || track.track_id || track.id) : null;
                const payload = { track_id: trackId };
                const resp = await fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
                const data = await resp.json().catch(() => null);
                if (resp.ok) {
                    // refresh server-backed queue state
                    await this.fetchQueue();
                    this.openMoreMenuFor = null;
                    this.currentMoreTrack = null;
                } else {
                    console.warn('addToQueue failed', data);
                }
            } catch (err) { console.error('Error addToQueue', err); }
        },
        async addToPlaylist(track, playlistId) {
            try {
                const userId = localStorage.getItem('musicfy_user_id');
                if (!userId) { this.$router.push('/login'); return; }
                if (!playlistId) {
                    console.warn('[addToPlaylist] called without playlistId', { track });
                    return;
                }
                // Prevent duplicates: check if track already in playlist
                const playlist = (Array.isArray(this.playlists) && this.playlists.find(p => p._id === playlistId)) || null;
                const newTrackId = track && (track._id || track.track_id || track.id) ? (track._id || track.track_id || track.id) : null;
                if (playlist && newTrackId) {
                    const exists = Array.isArray(playlist.tracks) && playlist.tracks.some(t => (t.track_id === newTrackId || t._id === newTrackId || t.id === newTrackId));
                    if (exists) {
                        // give user feedback and close chooser/menu
                        try { alert('La canción ya está en la playlist'); } catch (e) { console.log('La canción ya está en la playlist'); }
                        this.showPlaylistChooserFor = null;
                        this.currentMoreTrack = null;
                        this.openMoreMenuFor = null;
                        return;
                    }
                }
                // Use relative path in dev so Vite dev server proxy handles /api and avoids CORS
                const apiBase = (window.location.hostname === 'localhost' && window.location.port === '5173') ? '' : (window.location.hostname === 'localhost' ? `${window.location.protocol}//${window.location.hostname}:3000` : '');
                const url = `${apiBase}/api/playlists/${playlistId}/addTrack`;
                console.log('[addToPlaylist] invoked', { track, playlistId, userId, url });

                const newTrack = {
                    track_id: track._id || track.track_id || track.id || null,
                    added_by: userId,
                    added_at: new Date().toISOString()
                };
                const payload = {
                    user_id: userId,
                    playlist_id: playlistId,
                    playlist_title: playlist ? playlist.title : null,
                    new_track: newTrack
                };
                console.log('[addToPlaylist] payload ->', payload);

                const resp = await fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
                let body = null;
                try { body = await resp.json(); } catch (e) { /* ignore if no json */ }
                console.log('[addToPlaylist] response', { ok: resp.ok, status: resp.status, body });

                if (resp.ok) {
                    await this.fetchPlaylists();
                    this.openMoreMenuFor = null;
                    this.currentMoreTrack = null;
                    this.showPlaylistChooserFor = null;
                    try { window.location.reload(); } catch (e) { /* ignore */ }
                } else {
                    console.error('[addToPlaylist] failed', resp.status, body);
                }
            } catch (err) {
                console.error('Error addToPlaylist', err);
            }
        },
        async removeFromPlaylist(track) {
            try {
                const pl = this.selectedPlaylist;
                if (!pl || !pl._id) { console.warn('No playlist selected'); return; }
                const trackId = track.track_id || track._id || track.id || null;
                if (!trackId) { console.warn('No track id'); return; }
                const apiBase = (window.location.hostname === 'localhost' && window.location.port === '5173') ? '' : (window.location.hostname === 'localhost' ? `${window.location.protocol}//${window.location.hostname}:3000` : '');
                const url = `${apiBase}/api/playlists/${pl._id}/removeTrack`;
                console.log('[removeFromPlaylist] calling', url, { track_id: trackId });
                const resp = await fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ track_id: trackId }) });
                let body = null;
                try { body = await resp.json(); } catch (e) { /* ignore */ }
                console.log('[removeFromPlaylist] response', { ok: resp.ok, status: resp.status, body });
                if (resp.ok && body && body.playlist) {
                    // update selectedPlaylist and playlists in memory
                    this.selectedPlaylist = body.playlist;
                    if (Array.isArray(this.playlists)) {
                        const idx = this.playlists.findIndex(p => p._id === body.playlist._id);
                        if (idx !== -1) this.playlists.splice(idx, 1, body.playlist);
                    }
                    this.openMoreMenuFor = null;
                    this.currentMoreTrack = null;
                    this.showPlaylistChooserFor = null;
                } else {
                    console.error('removeFromPlaylist failed', resp.status, body);
                }
            } catch (err) { console.error('Error removeFromPlaylist', err); }
        },
        
        openCreateModal() {
            const uid = localStorage.getItem('musicfy_user_id');
            if (!uid) {
                // redirect to login when not authenticated
                this.$router.push('/login');
                return;
            }
            this.newPlaylist.title = '';
            this.newPlaylist.description = '';
            this.showCreateModal = true;
        },
        closeCreateModal() {
            this.showCreateModal = false;
        },
        async createPlaylist() {
            const uid = localStorage.getItem('musicfy_user_id');
            if (!uid) {
                this.$router.push('/login');
                return;
            }
            if (!this.newPlaylist.title || this.newPlaylist.title.trim().length === 0) {
                alert('Introduce un título para la playlist');
                return;
            }
            try {
                const apiBase = window.location.hostname === 'localhost' ? `${window.location.protocol}//${window.location.hostname}:3000` : '';
                const url = `${apiBase}/api/savePlaylist`;
                const payload = { user_id: uid, title: this.newPlaylist.title.trim(), description: this.newPlaylist.description || '' };
                const resp = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
                const data = await resp.json().catch(() => null);
                if (resp.ok && data && data.status === 'success') {
                    this.showCreateModal = false;
                    this.newPlaylist.title = '';
                    this.newPlaylist.description = '';
                    // refresh playlists
                    await this.fetchPlaylists();
                } else {
                    alert('Error al crear playlist: ' + (data && data.message ? data.message : resp.statusText));
                }
            } catch (err) {
                console.error('Error creando playlist:', err);
                alert('Error de red al crear playlist');
            }
        },
        logout() {
            console.log('Cerrando sesión...');
            this.isUserMenuOpen = false;
            // Remove persisted user id
            try { localStorage.removeItem('musicfy_user_id'); } catch (e) { /* ignore */ }
            // reload page to reset state
            window.location.reload();
        },
        closeOnClickOutside(event) {
            if (this.$refs.userMenuContainer && !this.$refs.userMenuContainer.contains(event.target)) {
                this.isUserMenuOpen = false;
            }
            // NOTE: Do NOT automatically close the queue popover on outside clicks.
            // The queue is now manually toggled by the user via the queue button or the close icon.
            // (Previously code here closed the queue when clicking outside.)
            // close any open "more" menus when clicking outside the .more-wrapper
            if (!event.target.closest || !event.target.closest('.more-wrapper')) {
                this.openMoreMenuFor = null;
                this.currentMoreTrack = null;
                // also ensure playlist chooser is cleared so it doesn't persist after outside click
                this.showPlaylistChooserFor = null;
            }
        }
        ,
        openAlbum(albumEntry, event) {
            // If an event is provided, ensure the click originated from an album card
            if (event && event.target) {
                // Walk up the DOM to see if we are inside an .album-card
                let el = event.target;
                let found = false;
                while (el && el !== document) {
                    if (el.classList && el.classList.contains && el.classList.contains('album-card')) {
                        found = true;
                        break;
                    }
                    el = el.parentNode;
                }
                if (!found) return; // ignore clicks that didn't come from the album card
                // avoid further propagation
                event.stopPropagation();
            }

            // Build a full track list for the clicked album by scanning the full catalog
            const albumTitle = (albumEntry && albumEntry.album && albumEntry.album.title) ? albumEntry.album.title.toString().toLowerCase() : '';
            const tracks = Array.isArray(this.catalog) ? this.catalog.filter(t => {
                return t.album && t.album.title && t.album.title.toString().toLowerCase() === albumTitle;
            }) : [];

            this.selectedAlbum = { album: albumEntry.album, tracks };
            // scroll to top of main content when opening
            const main = document.querySelector('.main-content');
            if (main) main.scrollTop = 0;
        },
        openArtist(artistEntry, event) {
            if (event && event.stopPropagation) event.stopPropagation();
            // artistEntry: { name, tracks }
            const tracks = Array.isArray(artistEntry.tracks) ? artistEntry.tracks : [];
            this.selectedAlbum = { album: { title: artistEntry.name, image: null }, tracks };
            const main = document.querySelector('.main-content');
            if (main) main.scrollTop = 0;
        },
        scrollArtists(direction) {
            const el = this.$refs.artistsRow;
            if (!el) return;
            const first = el.children && el.children[0];
            if (first) {
                const style = window.getComputedStyle(first);
                const gap = 12; // matches CSS gap
                const cardWidth = first.getBoundingClientRect().width;
                const amount = (cardWidth + gap) * 4; // scroll by 4 items
                if (direction === 'left') el.scrollBy({ left: -amount, behavior: 'smooth' });
                else el.scrollBy({ left: amount, behavior: 'smooth' });
                return;
            }
            // fallback
            const amount = el.clientWidth * 0.6;
            if (direction === 'left') el.scrollBy({ left: -amount, behavior: 'smooth' });
            else el.scrollBy({ left: amount, behavior: 'smooth' });
        },
        closeAlbum() {
            this.selectedAlbum = null;
            this.selectedPlaylist = null;
        },
        openFavorites() {
            if (!this.favorites) return;
            // Construir un objeto parecido a playlist para reutilizar openPlaylist
            const pseudo = {
                _id: this.favorites._id || ('fav_' + (this.favorites.user_id || 'unknown')),
                title: 'Tus favoritos',
                description: '',
                owner_id: this.favorites.user_id,
                tracks: Array.isArray(this.favorites.tracks) ? this.favorites.tracks.map(tid => ({ track_id: tid, added_by: this.favorites.user_id || 'user', added_at: new Date().toISOString() })) : []
            };
            // mark as favorite so templates can alter menu options
            pseudo.__isFavorite = true;
            this.openPlaylist(pseudo);
        },
        async playAlbum(albumEntry) {
            try {
                const userId = localStorage.getItem('musicfy_user_id');
                if (!userId) { this.$router.push('/login'); return; }
                // build an array of track ids from albumEntry.tracks (which may be full objects)
                const ids = (albumEntry && albumEntry.tracks) ? albumEntry.tracks.map(t => (typeof t === 'string') ? t : (t.track_id || t._id || t.id)).filter(Boolean) : [];
                const apiBase = window.location.hostname === 'localhost' ? `${window.location.protocol}//${window.location.hostname}:3000` : '';
                const url = `${apiBase}/api/queue/${encodeURIComponent(userId)}/replace`;
                const resp = await fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tracks: ids }) });
                const data = await resp.json().catch(() => null);
                if (resp.ok && data && data.queue) {
                    this.applyQueueUpdate(data.queue);
                } else {
                    console.warn('playAlbum replace failed', resp.status, data);
                }
            } catch (err) {
                console.error('Error playAlbum', err);
            }
        },
        openPlaylist(pl) {
            // normalize tracks: if tracks are strings (ids), try to resolve metadata from catalog
            const resolvedTracks = (pl.tracks || []).map((t) => {
                if (!t) return null;
                // t can be a string track id or object {track_id,...}
                const trackId = (typeof t === 'string') ? t : (t.track_id || t._id || null);
                const catalogMatch = trackId ? (this.catalog || []).find(ct => ct._id === trackId || ct.id === trackId) : null;
                if (catalogMatch) {
                    return {
                        track_id: trackId,
                        title: catalogMatch.title || catalogMatch.name || trackId,
                        artists: catalogMatch.artists || [],
                        duration_ms: catalogMatch.duration_ms || catalogMatch.duration || null,
                        added_by: (typeof t === 'object' && t.added_by) ? t.added_by : (pl.owner_id || pl.owner || 'user'),
                        raw: t
                    };
                }
                // fallback: keep minimal info
                return (typeof t === 'string') ? { track_id: t, title: t, artists: [], duration_ms: null, added_by: pl.owner_id || pl.owner || 'user', raw: t } : { ...t };
            }).filter(Boolean);

            this.selectedPlaylist = { ...pl, tracks: resolvedTracks };
            // scroll to top of main content when opening
            const main = document.querySelector('.main-content');
            if (main) main.scrollTop = 0;
        },
        closePlaylist() {
            this.selectedPlaylist = null;
        },
        toggleMute() {
            this.muted = !this.muted;
            if (!this.muted && this.volume <= 0) this.volume = 0.2;
        },
        setVolumeFromEvent(e) {
            const el = this.$refs.volumeBar;
            if (!el) return;
            const rect = el.getBoundingClientRect();
            const x = (e.clientX !== undefined) ? e.clientX : (e.touches && e.touches[0] && e.touches[0].clientX) || 0;
            let pct = (x - rect.left) / rect.width;
            pct = Math.max(0, Math.min(1, pct));
            this.volume = pct;
            this.muted = this.volume <= 0;
        },
        startDrag(e) {
            this._isDraggingVolume = true;
            window.addEventListener('mousemove', this.onDrag);
            window.addEventListener('mouseup', this.stopDrag);
            window.addEventListener('touchmove', this.onDrag, { passive: false });
            window.addEventListener('touchend', this.stopDrag);
            this.setVolumeFromEvent(e);
        },
        onDrag(e) {
            if (!this._isDraggingVolume) return;
            e.preventDefault();
            this.setVolumeFromEvent(e);
        },
        stopDrag() {
            this._isDraggingVolume = false;
            window.removeEventListener('mousemove', this.onDrag);
            window.removeEventListener('mouseup', this.stopDrag);
            window.removeEventListener('touchmove', this.onDrag);
            window.removeEventListener('touchend', this.stopDrag);
        },
        async deletePlaylist(playlistId) {
            if (!playlistId) return;
            if (!confirm('¿Eliminar esta playlist? Esta acción no se puede deshacer.')) return;
            try {
                const apiBase = window.location.hostname === 'localhost' ? `${window.location.protocol}//${window.location.hostname}:3000` : '';
                const url = `${apiBase}/api/deletePlaylist/${playlistId}`;
                const resp = await fetch(url, { method: 'DELETE' });
                const data = await resp.json().catch(() => null);
                if (resp.ok && data && data.status === 'success') {
                    this.selectedPlaylist = null;
                    await this.fetchPlaylists();
                } else {
                    alert('Error al eliminar playlist');
                }
            } catch (err) {
                console.error('Error al eliminar playlist:', err);
                alert('Error de red al eliminar playlist');
            }
        },
    },

    async mounted() {
        document.addEventListener('click', this.closeOnClickOutside);
        await this.fetchCatalog();
        await this.fetchPlaylists();
        await this.fetchFavorites();
        // Load the user's queue on initial page load so the queue UI reflects server state immediately
        await this.fetchQueue();
        // initialize playback timer state for current track
        this.resetPlaybackForCurrent();
        // watch for changes to current track and reset timer
        this._unwatchCurrent = this.$watch(() => (this.currentQueue && this.currentQueue.current_track) ? String(this.currentQueue.current_track) : null, (newVal, oldVal) => {
            if (newVal !== oldVal) this.resetPlaybackForCurrent();
        });
        // refresh queue when tab becomes visible (helps pick up external DB changes)
        document.addEventListener('visibilitychange', this.onVisibilityChange);
    },

    beforeUnmount() {
        document.removeEventListener('click', this.closeOnClickOutside);
        document.removeEventListener('visibilitychange', this.onVisibilityChange);
        if (this._unwatchCurrent) try { this._unwatchCurrent(); } catch(e) {}
        // clear playback interval when leaving
        this._clearPlaybackInterval();
    }
};
</script>

<style>
:root {
    --background-base: #000;
    --background-highlight: #121212;
    --background-press: #232323;
    --text-base: #fff;
    --text-subdued: #b3b3b3;
    --card-radius: 8px;
    --sidebar-width: 350px;
    --sidebar-width-collapsed: 88px;
}

body {
    margin: 0;
    font-family: 'Franklin Gothic', sans-serif;
    background-color: var(--background-base);
    color: var(--text-base);
    overflow: hidden;
}

#spotify-clone {
    display: grid;
    grid-template-areas: 'sidebar main-view' 'player-bar player-bar';
    grid-template-columns: var(--sidebar-width) 1fr;
    grid-template-rows: 1fr auto;
    height: 100vh;
    gap: 8px;
    padding: 8px;
    box-sizing: border-box;
    transition: grid-template-columns 0.3s ease;
}

/* === ESTADO COLAPSADO === */
#spotify-clone.sidebar-collapsed {
    grid-template-columns: var(--sidebar-width-collapsed) 1fr;
}

#spotify-clone.sidebar-collapsed .library-title-text {
    display: none;
}

#spotify-clone.sidebar-collapsed .library-title-button {
    justify-content: center;
    padding: 12px 0;
}

#spotify-clone.sidebar-collapsed .library-content {
    opacity: 0;
    pointer-events: none;
}


/* === ESTILOS BARRA LATERAL === */
.sidebar {
    grid-area: sidebar;
    display: flex;
    flex-direction: column;
    gap: 8px;
    transition: width 0.3s ease;
}

.library {
    background-color: var(--background-highlight);
    border-radius: var(--card-radius);
    padding: 8px;
    display: flex;
    flex-direction: column;
}

.library-header {
    color: var(--text-subdued);
    font-weight: bold;
    margin-bottom: 8px;
}

.library-title-button {
    display: flex;
    align-items: center;
    gap: 16px;
    background: none;
    border: none;
    color: inherit;
    font: inherit;
    width: 100%;
    padding: 4px 8px;
    border-radius: 4px;
    cursor: pointer;
}

.library-title-button:hover {
    background-color: var(--background-press);
}


.library-content {
    transition: opacity 0.2s ease;
}

.library-filters {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;
    padding: 0 8px;
}

.filter-btn {
    background-color: var(--background-press);
    color: var(--text-base);
    border: none;
    border-radius: 20px;
    padding: 6px 12px;
    font-size: 14px;
    cursor: pointer;
    white-space: nowrap;
}

.filter-btn.active {
    background-color: #fff;
    color: #000;
}

.library-items {
    overflow-y: auto;
    flex-grow: 1;
    padding: 0 8px;
}

/* Custom vertical scrollbar styling for main vertical scroll areas */
.library-items, .main-content, .tracks-table-wrap, .queue-list {
    /* Firefox */
    scrollbar-width: thin;
    scrollbar-color: rgba(255,255,255,0.12) transparent;
}

/* WebKit browsers: style vertical scrollbars */
.library-items::-webkit-scrollbar, .main-content::-webkit-scrollbar, .tracks-table-wrap::-webkit-scrollbar, .queue-list::-webkit-scrollbar {
    width: 10px;
}
.library-items::-webkit-scrollbar-track, .main-content::-webkit-scrollbar-track, .tracks-table-wrap::-webkit-scrollbar-track, .queue-list::-webkit-scrollbar-track {
    background: transparent;
}
.library-items::-webkit-scrollbar-thumb, .main-content::-webkit-scrollbar-thumb, .tracks-table-wrap::-webkit-scrollbar-thumb, .queue-list::-webkit-scrollbar-thumb {
    background: rgba(255,255,255,0.12);
    border-radius: 8px;
    border: 2px solid transparent; /* creates padding between thumb and track */
    background-clip: padding-box;
}
.library-items::-webkit-scrollbar-thumb:hover, .main-content::-webkit-scrollbar-thumb:hover, .tracks-table-wrap::-webkit-scrollbar-thumb:hover, .queue-list::-webkit-scrollbar-thumb:hover {
    background: rgba(255,255,255,0.18);
}

/* === ESTILOS BÚSQUEDA EN LIBRERÍA === */
.library-search-container {
    width: 100%;
    margin-bottom: 16px;
}

.search-default-view {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.search-action-button {
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
}

.search-icon {
    color: var(--text-subdued);
    width: 20px;
    height: 20px;
}

.search-icon:hover {
    color: var(--text-base);
}

.search-active-view {
    display: flex;
    align-items: center;
    background-color: #2a2a2a;
    border-radius: 6px;
    padding: 8px 12px;
    border: 1px solid transparent;
}

.search-active-view:focus-within {
    border-color: #fff;
}

.search-icon-active {
    color: var(--text-subdued);
    width: 20px;
    height: 20px;
    margin-right: 8px;
}

.search-active-view input {
    width: 100%;
    background: transparent;
    border: none;
    outline: none;
    color: #fff;
    font-size: 14px;
}

.clear-button {
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
    margin-left: 8px;
}

.clear-icon {
    color: var(--text-subdued);
    width: 18px;
    height: 18px;
}

.clear-icon:hover {
    color: #fff;
}

/* === FIN ESTILOS BÚSQUEDA === */

/* Estilos para la lista de items (usado en ambas búsquedas) */
.item-list-container {
    list-style: none;
    padding: 0;
    margin: 0;
}

.item-list-container li {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px;
    border-radius: 4px;
    cursor: pointer;
}

.item-list-container li:hover {
    background-color: var(--background-press);
}

.item-list-container li img {
    width: 48px;
    height: 48px;
    border-radius: 4px;
    object-fit: cover;
}

.playlist-icon {
    width: 48px;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
}
.playlist-icon img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 6px;
}
.playlist-icon.small { width: 40px; height: 40px; }
.favorite-item { padding: 6px 8px; margin-bottom: 6px; border-radius: 6px; }
.favorite-item:hover { background: var(--background-press); cursor: pointer; }

/* Estilos para el estado colapsado: acciones rápidas */
.collapsed-actions { display:flex; flex-direction: column; gap:8px; align-items:center; padding: 12px 0; height: 100%; justify-content: space-between; }
.collapsed-top { display:flex; flex-direction: column; align-items:center; gap:8px; }
.collapsed-bottom { display:flex; align-items:center; justify-content:center; padding-bottom:8px; }
.icon-small-btn { width:36px; height:36px; border-radius:6px; background: transparent; border:none; color:var(--text-subdued); display:flex; align-items:center; justify-content:center; cursor:pointer }
.icon-small-btn:hover { background: rgba(255,255,255,0.02); color:var(--text-base) }
.library-title-label { padding: 8px 12px; font-weight:600; color: var(--text-base); text-align:left; }
.library-title { padding: 10px 12px; font-weight:700; color: var(--text-base); }

/* Quick playlist buttons in expanded aside */
.quick-playlists { display:flex; gap:8px; padding: 8px 12px; }
.quick-playlist-btn { width:34px; height:34px; border-radius:6px; background:transparent; border:none; color:var(--text-subdued); display:flex; align-items:center; justify-content:center; cursor:pointer }
.quick-playlist-btn:hover { background: rgba(255,255,255,0.02); color:var(--text-base) }

/* Artistas: fila horizontal desplazable */
.artists-controls { display:flex; align-items:center; gap:8px; }
.artists-row { display:flex; gap:12px; overflow-x:auto; scroll-behavior:smooth; padding: 8px 0; }
/* Hide horizontal scrollbar but allow horizontal scrolling (for UX: nav buttons handle movement) */
.artists-row { -ms-overflow-style: none; /* IE/Edge */
    scrollbar-width: none; /* Firefox */
}
.artists-row::-webkit-scrollbar { display: none; height: 0; } /* WebKit */
.artist-card { min-width: 160px; width: 160px; display:flex; flex-direction:column; align-items:center; padding:10px; background: linear-gradient(180deg, rgba(255,255,255,0.02), transparent); border-radius:8px; cursor:pointer }
.artist-icon { width:56px; height:56px; display:flex; align-items:center; justify-content:center; background: rgba(255,255,255,0.03); border-radius:50%; margin-bottom:8px; color: #fff }
.artist-icon svg { color: #fff; stroke: #fff; }
.artist-title { color: #fff; font-weight:600; text-align:center; margin-bottom:4px }
.artist-subtitle { color: var(--text-subdued); font-size:13px }
.artists-nav { width:34px; height:34px; border-radius:6px; background:transparent; border:none; color:var(--text-subdued); display:flex; align-items:center; justify-content:center; cursor:pointer }
.artists-nav:hover { background: rgba(255,255,255,0.02); color:var(--text-base) }
.icon-playlist-btn { width:30px; height:30px; border-radius:6px; background: transparent; border:none; color:var(--text-subdued); display:flex; align-items:center; justify-content:center; cursor:pointer }
.icon-playlist-btn:hover { background: rgba(255,255,255,0.02); color:var(--text-base) }
.collapsed-playlists { overflow-x:auto; /* horizontal scroller for collapsed icons */
    -ms-overflow-style: none; /* hide scrollbar in IE/Edge */
    scrollbar-width: none; /* hide scrollbar in Firefox */
}
.collapsed-playlists::-webkit-scrollbar { display: none; height: 0; }
.collapsed-playlists::-webkit-scrollbar-thumb { background: transparent; }
.item-text {
    text-align: left;
}
.item-list-container li .item-title,
.item-list-container li .item-subtitle {
    text-align: left;
}

.item-title {
    margin: 0;
    font-weight: 500;
    font-size: 16px;
    color: var(--text-base);
}

.item-subtitle {
    margin: 0;
    font-size: 14px;
    color: var(--text-subdued);
}

/* Crear playlist - botón y contenedor */
.create-playlist-area {
    padding: 8px;
    display: flex;
    justify-content: center;
}
.create-playlist-button {
    width: 100%;
    background-color: var(--background-press);
    color: var(--text-base);
    border: none;
    padding: 10px 12px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
}
.create-playlist-button:hover {
    background-color: #fff;
    color: #000;
}

/* Modal crear playlist */
.modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2000;
}
.modal {
    background: var(--background-highlight);
    padding: 18px;
    border-radius: 8px;
    width: 420px;
    max-width: calc(100% - 32px);
    color: var(--text-base);
    box-shadow: 0 8px 24px rgba(0,0,0,0.6);
}
.modal h3 { margin: 0 0 12px 0; }
.modal input, .modal textarea {
    width: 100%;
    padding: 8px 10px;
    border-radius: 6px;
    border: 1px solid transparent;
    background: #222;
    color: #fff;
    margin-bottom: 10px;
    box-sizing: border-box;
}
.modal textarea {
    max-height: 160px; /* prevent overflowing modal */
    min-height: 80px;
    overflow-y: auto;
    resize: vertical; /* allow user to resize vertically if needed */
}
.modal { max-height: calc(100vh - 120px); overflow: auto; }
.modal-actions { display:flex; justify-content:flex-end; gap:8px; }
.modal-actions button { padding:8px 12px; border-radius:6px; border:none; cursor:pointer }
.modal-actions button:first-child { background: transparent; color: var(--text-subdued) }
.modal-actions button:last-child { background: #1db954; color: #000; font-weight:700 }


/* === ESTILOS CONTENIDO PRINCIPAL === */
.main-content {
    grid-area: main-view;
    background: linear-gradient(to bottom, #222, #121212);
    border-radius: var(--card-radius);
    padding: 16px;
    overflow-y: auto;
    /* <-- AÑADE ESTA LÍNEA */
}

/* Evitar scroll horizontal en la sección principal */
.content-section {
    box-sizing: border-box;
    overflow: hidden;
}
.album-detail {
    max-width: 100%;
    overflow: hidden;
}
.album-header {
    display: flex;
    gap: 18px;
    align-items: center;
}
.album-cover { flex: 0 0 auto; width: 140px; height: 140px; display:flex; align-items:center; justify-content:center }
.album-meta { flex: 1 1 auto; min-width: 0; }
.meta-left { display:flex; flex-direction:column; gap:8px }
.meta-right { display:flex; gap:12px; align-items:center; flex: 0 0 auto }
.playlist-title { margin:0 }
.playlist-description { margin: 4px 0 0; color: var(--text-subdued); max-width: 100%; }
.action-button { padding:10px 14px; border-radius:20px; border:none; cursor:pointer; font-weight:600; white-space:nowrap }
.action-button.play-album { background: #1db954; color:#000 }
.action-button.delete-playlist { background: transparent; color: #ff6b6b; border:1px solid rgba(255,107,107,0.12) }
.action-button.delete-playlist:hover { background: rgba(255,107,107,0.04) }

/* Hacer la tabla de pistas responsiva sin forzar scroll horizontal general */
.tracks-table-wrap { overflow-x: auto; width: 100%; }
.tracks-table { width: 100%; border-collapse: collapse; }
.tracks-table th, .tracks-table td { padding: 12px 8px; }

.main-header {
    display: flex;
    align-items: center;
    position: sticky;
    top: 0;
    background: #1a1a1a;
    padding: 10px 16px;
    margin: -16px -16px 16px -16px;
    z-index: 10;
    gap: 16px;
}

/* === ESTILOS PARA EL MENÚ DE USUARIO (AÑADIDO) === */
.user-menu-container {
    position: relative;
    margin-left: auto;
    /* Empuja el menú al final del header */
}

.user-menu-button {
    background-color: rgb(42, 42, 42);
    border: none;
    color: #fff;
    border-radius: 50%;
    width: 32px;
    height: 32px;
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;
}

.user-dropdown-menu {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    width: 200px;
    background-color: #282828;
    border-radius: 4px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
    padding: 4px;
    z-index: 100;
}

.user-dropdown-menu ul {
    list-style: none;
    margin: 0;
    padding: 0;
}

.user-dropdown-menu li a,
.user-dropdown-menu li button {
    display: block;
    width: 100%;
    padding: 12px 16px;
    background: none;
    border: none;
    color: #fff;
    text-align: left;
    font-size: 14px;
    text-decoration: none;
    cursor: pointer;
    box-sizing: border-box;
}

.user-dropdown-menu li a:hover,
.user-dropdown-menu li button:hover {
    background-color: #3e3e3e;
}

/* Animación de Fade para el menú */
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.15s ease, transform 0.15s ease;
    transform-origin: top right;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
    transform: scale(0.95);
}

.sidebar-button {
    background-color: rgb(42, 42, 42);
    border: none;
    color: #fff;
    border-radius: 50%;
    width: 32px;
    height: 32px;
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;
    flex-shrink: 0;
}

.search-bar {
    display: flex;
    align-items: center;
    background-color: #2a2a2a;
    border-radius: 50px;
    padding: 0px 16px;
    width: 100%;
    max-width: 450px;
    border: 1px solid transparent;
    transition: all 0.2s ease-in-out;
}

.search-bar>.sidebar-button {
    background-color: transparent;
}

.search-bar:focus-within {
    border-color: #fff;
    box-shadow: 0 0 5px rgba(255, 255, 255, 0.5);
}

.search-bar input {
    flex-grow: 1;
    background: transparent;
    border: none;
    outline: none;
    color: #ffffff;
    font-size: 14px;
    margin: 0 12px;
    padding: 10px 0;
}

.search-bar input::placeholder {
    color: #b3b3b3;
}

.search-controls {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 10px;
    margin-bottom: 10px;
}
.sort-label { color: var(--text-subdued); font-size: 14px; }
.styled-select { background-color: #2a2a2a; border: 1px solid transparent; color: #fff; padding: 6px 10px; border-radius: 6px; }
.styled-toggle { background-color: #2a2a2a; border: 1px solid transparent; color: #fff; padding: 6px 8px; border-radius: 6px; cursor: pointer; }

.songs-section .catalog-list { margin-top: 8px; }
.albums-section .card { background-color: #181818; }
.album-card { display: flex; flex-direction: column; align-items: flex-start; gap: 16px; padding: 4px; }
.card-image { width: 100%; padding-bottom: 80%; border-radius: var(--card-radius); margin-bottom: 2px; background-size: cover; background-position: center; position: relative; display:flex; align-items:center; justify-content:center; }
.disc-icon { opacity: 0.95; }

/* Mantener tamaño del icono pero colocarlo en la parte inferior del recuadro cerca del título */
.albums-section .disc-icon { width: 120px; height: 120px; position: absolute; bottom: -18px; left: 50%; transform: translateX(-50%); }
.albums-section .card-image { display: block; }
/* Ajustes de márgenes para acercar título al icono */
.album-title { margin-top: 2px; }
.album-subtitle { margin-top: 0px; }
.album-title { color: #ffffff; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.album-subtitle { color: var(--text-subdued); font-size: 13px; }

/* Estilos para los encabezados de resultados */
.search-results-container h2 { text-align: left; color: #ffffff; margin-top: 0; font-size: 24px; }
.search-results-container h3 { text-align: left; color: #ffffff; margin-bottom: 6px; font-size: 18px; }

.content-section h2 {
    font-size: 24px;
}

.search-results-container h2 {
    font-size: 24px;
}

.grid-container {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 24px;
}

.card {
    background-color: #181818;
    border-radius: var(--card-radius);
    padding: 16px;
    cursor: pointer;
    transition: background-color 0.3s;
}

.card:hover {
    background-color: #282828;
}

.card-image {
    width: 100%;
    padding-bottom: 100%;
    border-radius: var(--card-radius);
    margin-bottom: 12px;
    background-size: cover;
    background-position: center;
}

/* Override solo para los álbumes en los resultados para que no queden tan altos */
.albums-section .card-image { padding-bottom: 60%; }

/* Asegurar truncamiento multi-linea de títulos en las tarjetas del grid */
.album-title { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; line-clamp: 2; overflow-wrap: anywhere; }

.card-title {
    margin: 0 0 4px 0;
    font-size: 16px;
    font-weight: bold;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.card-subtitle {
    margin: 0;
    font-size: 14px;
    color: var(--text-subdued);
    overflow: hidden;
}

/* Album detail (embedded in content flow) */
.album-detail-overlay {
    display: block;
    background: transparent;
    padding: 0;
    margin-top: 12px;
}
.album-detail {
    background: #121212;
    width: calc(100% - 0px);
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 6px 18px rgba(0,0,0,0.4);
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 12px;
}
.close-album {
    background: none;
    border: none;
    color: #fff;
    font-size: 24px;
    position: absolute;
    right: 50px; /* mover hacia la izquierda para no salirse del contenedor */
    top: 12px;
    cursor: pointer;
    z-index: 50;
    padding: 6px;
    border-radius: 6px;
}
.album-header { display:flex; gap: 18px; align-items: flex-start; }
.album-cover { width: 140px; height: 140px; border-radius: 6px; background-size: cover; background-position: center; display:flex; align-items:center; justify-content:center; flex: 0 0 auto }
.album-meta h1 { margin: 0; color: #fff; font-size: 22px; }
.album-meta { display:flex; flex-direction: column; align-items: flex-start; }
.meta-info { display: flex; flex-direction: column; gap: 6px; align-items: flex-start; text-align: left; }
.meta-sub { color: var(--text-subdued); margin-top: 8px; }
.play-album { background: #1db954; border: none; color: #fff; padding: 8px 12px; border-radius: 20px; cursor: pointer; margin-top: 12px; }
.album-tracks { margin-top: 12px; }
.tracks-table { width: 100%; border-collapse: collapse; }
.tracks-table th, .tracks-table td { padding: 8px 12px; text-align: left; color: #fff; }
.tracks-table thead th { color: var(--text-subdued); font-weight: 600; }
.tracks-table tbody tr { border-top: 1px solid rgba(255,255,255,0.03); }

/* Track actions inside album detail */
.track-actions { display: flex; gap: 8px; align-items: center; justify-content: flex-end; }
.track-title { font-weight: 600; }
.track-artists { color: var(--text-subdued); font-size: 12px; }
.track-duration { color: var(--text-subdued); }
.icon-small { width: 16px; height: 16px; }
.tracks-table .icon-button { padding: 6px; }
.tracks-table .like-button.liked .icon-small { color: #ff3b6b; }

/* Media query: en pantallas muy pequeñas, reducir paddings y tamaño del cover para evitar recortes */
@media (max-width: 720px) {
    .album-cover { width: 110px; height: 110px; }
    .album-detail { padding: 12px; }
    .close-album { right: 12px; top: 8px; }
    .album-tracks { max-height: calc(55vh - 180px); }
}

/* === ESTILOS CATALOGO (LISTA UNA COLUMNA) === */
.catalog-list {
    width: 100%;
}
.catalog-items {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
}
.catalog-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px;
    border-radius: 8px;
    background-color: rgba(255,255,255,0.03);
}
.catalog-item-left {
    display: flex;
    align-items: center;
    gap: 12px;
}
.catalog-thumb {
    width: 48px;
    height: 48px;
    background-size: cover;
    background-position: center;
    border-radius: 6px;
    background-color: #2a2a2a;
}
.catalog-title { font-size: 16px; display: block; }
.catalog-artists { color: var(--text-subdued); font-size: 13px; }
.catalog-duration { color: var(--text-subdued); }

.content-section h2 { color: #ffffff; text-align: left; margin-left: 0; }
.catalog-title { color: #ffffff; text-align: left; }
.catalog-artists { text-align: left; }
.thumb-play { background: rgba(0,0,0,0.4); border: none; width: 36px; height: 36px; border-radius: 50%; display:flex; align-items:center; justify-content:center; }
.thumb-play-icon { width: 18px; height: 18px; color: #fff; }
.icon-button { background: none; border: none; padding: 6px; cursor: pointer; }
.icon-heart { width: 18px; height: 18px; color: var(--text-subdued); }
.liked .icon-heart { color: #ff6b6b; }
.icon-more { width: 18px; height: 18px; color: var(--text-subdued); }

/* centrar overlay de play dentro de thumb */
.catalog-thumb { position: relative; overflow: hidden; }
.thumb-play { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); opacity: 0.9; transition: transform .12s ease, opacity .12s ease, background-color .12s ease; }
.catalog-thumb:hover .thumb-play { opacity: 1; transform: translate(-50%, -50%) scale(1.06); background-color: rgba(0,0,0,0.6); }
.catalog-thumb:hover .thumb-play-icon { color: #ffffff; }

/* separar acciones de la duración */
.catalog-actions { display: flex; align-items: center; gap: 12px; }
.like-button { display: inline-flex; align-items: center; justify-content: center; }
.like-button.liked .icon-heart { color: #ff3b6b; }
.catalog-duration { margin-left: 8px; color: var(--text-subdued); }

/* === ESTILOS REPRODUCTOR === */
.player-bar {
    grid-area: player-bar;
    padding: 12px 16px;
    display: grid;
    grid-template-columns: 1fr 2fr 1fr;
    align-items: center;
    gap: 16px;
    border-top: #282828 solid 1px;
}

.player-controls {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 16px;
}

/* ensure left/center/right sections align properly */
.player-controls.left-controls { justify-content: flex-start; padding-left: 40px; }
.player-options.right-options { justify-content: flex-end; display:flex; align-items:center; gap:12px }
.player-center { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px }
.player-center .progress-title { font-weight:600; color:#fff; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; width:100%; text-align:center }
.player-center .center-bar { width:100%; }
.player-center .progress-times { display:flex; justify-content:space-between; width:100%; color:var(--text-subdued); font-size:12px; padding:0 12px; box-sizing:border-box }
.player-center .progress-times .elapsed, .player-center .progress-times .total { min-width:40px }

.control-icon {
    width: 20px;
    height: 20px;
    color: var(--text-subdued);
    cursor: pointer;
}

.control-icon:hover {
    color: var(--text-base);
}

/* Footer play-button: apply q-thumb-play look locally so it matches queue buttons
   without modifying other components. This targets only the player-bar footer. */
.player-bar .play-button {
    background: rgba(0,0,0,0.35);
    border: none;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
}
.player-bar .play-button svg,
.player-bar .play-button .player-icon {
    color: #fff !important;
    stroke: #fff !important;
    fill: #fff !important;
    width: 18px;
    height: 18px;
}

.progress-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    color: var(--text-subdued);
    font-size: 12px;
}

.volume-level {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    background: #1db954;
    border-radius: 3px;
    transition: width 120ms linear;
    z-index: 1; /* above the rail (0) */
    pointer-events: none;
}

.volume-handle {
    position: absolute;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 18px;
    height: 18px;
    background: #ffffff;
    border-radius: 50%;
    box-shadow: 0 2px 6px rgba(0,0,0,0.6);
    transition: left 120ms linear, transform 90ms;
    z-index: 3; /* above the fill */
    border: 2px solid rgba(0,0,0,0.18);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: visible;
    cursor: pointer;
}

.volume-handle::before {
    content: '';
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #1db954;
    display: block;
    border: 1.5px solid #ffffff;
    box-sizing: border-box;
}

.volume-handle::after {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: transparent;
}


.volume-toggle { background: transparent; border: none; padding: 4px; display: inline-flex; align-items: center; justify-content: center; }
.volume-bar:hover .volume-handle { transform: translate(-50%, -50%) scale(1.08); }


.progress-bar .bar {
    flex-grow: 1;
    background-color: #535353;
    height: 4px;
    border-radius: 2px;
}

/* Ensure the bar is the positioning context for the absolute handle */
.progress-bar .bar {
    position: relative;
    overflow: visible;
    cursor: pointer;
}

.progress-bar .progress {
    background-color: var(--text-subdued);
    height: 100%;
    width: 10%;
    border-radius: 2px;
}

.player-options {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 12px;
}

/* Ensure the volume bar cannot stretch to fill the parent/container */
.player-options .volume-bar {
    display: inline-block;
    align-self: center; /* center inside flex parent */
    width: 80px !important;
    height: 6px !important;
    max-height: 12px;
    overflow: visible;
}

/* Make the bar the positioning context no matter what else is on the page */
.player-options .volume-bar {
    position: relative !important;
}

/* Constrain the active fill to the bar's height and prevent it from using bottom:0 to stretch */
.player-options .volume-bar .volume-level {
    position: absolute !important;
    left: 0 !important;
    top: 0 !important;
    bottom: auto !important;
    height: 100% !important;
    max-height: 12px !important;
    border-radius: 3px;
    overflow: hidden !important;
}

/* Ensure handle also targets the bar specifically */
.player-options .volume-bar .volume-handle {
    position: absolute !important;
    top: 50% !important;
    transform: translate(-50%, -50%) !important;
}

/* Final volume-bar sizing is defined above; no duplicate needed below */

/* Queue popover styles */
.queue-container { position: relative; }
.queue-button { background: transparent; border: none; padding: 6px; border-radius: 6px; }
.queue-popover {
    position: absolute;
    right: 0;
    bottom: 40px;
    width: 320px;
    max-height: 320px;
    background: var(--background-highlight);
    border-radius: 8px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.6);
    overflow: hidden;
    z-index: 1200;
    display: flex;
    flex-direction: column;
}
.queue-header { padding: 8px 12px; font-weight: 700; color: var(--text-base); border-bottom: 1px solid rgba(255,255,255,0.03); }
.queue-list { overflow-y: auto; max-height: 260px; }
.queue-loading, .queue-empty { padding: 12px; color: var(--text-subdued); }
.queue-list ul { list-style: none; margin: 0; padding: 0; }
.queue-item { display:flex; gap:12px; align-items:center; padding: 10px 12px; border-bottom: 1px solid rgba(255,255,255,0.02); }
.q-thumb { width:56px; height:56px; background: rgba(255,255,255,0.02); border-radius:6px; background-size:cover; background-position:center; position:relative; overflow:hidden; }
.q-thumb-play { position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); background: rgba(0,0,0,0.35); border:none; width:36px; height:36px; border-radius:50%; display:flex; align-items:center; justify-content:center; cursor:pointer; }
.q-thumb-play.next { background: rgba(255,255,255,0.12); }
.thumb-play-icon.next-play { color: #ffffff; }
/* ensure queue thumb play icons are black when shown on light backgrounds */
.q-thumb-play svg, .thumb-play-icon svg { color: #fff !important; stroke: #fff !important; fill: #fff !important; }
/* also ensure small thumb icons keep their previous white coloring */
.thumb-play-icon { color: #fff; }
.q-meta { flex:1; min-width:0; text-align:left; }
.q-title { font-size: 14px; font-weight:600; white-space:nowrap; text-overflow:ellipsis; overflow:hidden; color:#ffffff; }
.q-sub { font-size:12px; color:var(--text-subdued); white-space:nowrap; overflow:hidden; text-overflow:ellipsis }
.q-actions { margin-left:8px; }
.remove-queue .trash-icon { color: #e63946; width:18px; height:18px; }

.fade-enter-active, .fade-leave-active { transition: opacity .12s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0 }

/* More-menu popover styling (three dots menu) */
.more-wrapper {
    position: relative;
    display: inline-block;
    margin-left: 0; /* ensure no manual shift on wrapper */
}
.tracks-table td .track-actions,
.tracks-table td .catalog-actions,
.catalog-item .catalog-actions {
    display: flex;
    align-items: center;
    gap: 8px; /* consistent spacing between buttons */
    justify-content: flex-start; /* align buttons to the left inside the cell */
    margin-left: -10px; /* nudge the entire group slightly left without creating a transform containing block */
}
.more-wrapper .more-button {
    margin-left: 0; /* remove leftover per-button shifts */
}
.more-menu {
    position: absolute;
    /* open to the left of the button to avoid vertical overlap */
    right: 100%;
    top: 0;
    transform: none;
    background: var(--background-highlight);
    border-radius: 8px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.6);
    padding: 6px;
    min-width: 160px;
    z-index: 99999; /* very high to ensure it overlays everything */
}
.more-menu .menu-item {
    display: block;
    width: 100%;
    text-align: left;
    background: transparent;
    border: none;
    color: var(--text-base);
    padding: 8px 10px;
    border-radius: 6px;
    cursor: pointer;
}
.more-menu .menu-item:hover { background: rgba(255,255,255,0.03); }

/* Playlist chooser: appear to the left of the more-menu so it doesn't overlap other elements */
.playlist-chooser {
    position: absolute;
    /* place left of the menu (one step further left) */
    right: calc(100% + 8px);
    top: 0;
    width: max-content;
    min-width: 200px;
    max-width: 520px;
    max-height: 320px;
    background: var(--background-highlight);
    border-radius: 8px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.6);
    padding: 8px;
    overflow: hidden;
    z-index: 100000; /* ensure chooser is above the more-menu and other elements */
}
.chooser-header input { width: 100%; padding: 8px; background: #222; border-radius: 6px; border: 1px solid rgba(255,255,255,0.03); color: #fff }
.chooser-list { overflow-y: auto; max-height: 240px; margin-top: 8px; }
.playlist-chooser .menu-item { display:block; padding:8px 10px; text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis }
.playlist-chooser .menu-item:hover { background: rgba(255,255,255,0.02); }
/* Action buttons (play, like, more) - force icons to white and normalize hover */
.tracks-table td .track-actions .icon-button,
.tracks-table td .catalog-actions .icon-button,
.catalog-item .catalog-actions .icon-button,
.track-actions .icon-button,
.catalog-actions .icon-button {
    color: var(--text-base); /* make icon stroke/fill use white */
    background: transparent;
}
.tracks-table td .track-actions .icon-button:hover,
.tracks-table td .catalog-actions .icon-button:hover,
.catalog-item .catalog-actions .icon-button:hover {
    background: rgba(255,255,255,0.02);
}
/* Ensure heart/icon inside like-button is white when not liked; keep liked color override elsewhere */
.like-button .icon-small,
.catalog-actions .like-button .icon-heart {
    color: var(--text-base);
}

/* Progress handle (seek scrubber) */
.progress-bar .progress-handle {
    position: absolute;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 2px 6px rgba(0,0,0,0.6);
    border: 2px solid rgba(0,0,0,0.12);
    z-index: 4;
    cursor: pointer;
}

.progress-bar .progress {
    pointer-events: none; /* allow clicks to fall through to bar */
}


</style>