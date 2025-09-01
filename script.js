// Configuration de l'API Deezer
const DEEZER_API_BASE = 'https://api.deezer.com';
const CORS_PROXY = 'https://cors-anywhere.herokuapp.com/';

// Éléments du DOM
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const searchResults = document.getElementById('searchResults');
const featuredContent = document.getElementById('featuredContent');
const tracksGrid = document.getElementById('tracksGrid');
const resultsCount = document.getElementById('resultsCount');
const loadingSpinner = document.getElementById('loadingSpinner');

// Éléments du lecteur
const playerContainer = document.getElementById('playerContainer');
const audioPlayer = document.getElementById('audioPlayer');
const currentTrackImage = document.getElementById('currentTrackImage');
const currentTrackTitle = document.getElementById('currentTrackTitle');
const currentTrackArtist = document.getElementById('currentTrackArtist');
const playPauseBtn = document.getElementById('playPauseBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const currentTime = document.getElementById('currentTime');
const totalTime = document.getElementById('totalTime');
const progressBar = document.querySelector('.progress-bar');
const progressFill = document.getElementById('progressFill');
const progressHandle = document.getElementById('progressHandle');
const volumeBar = document.querySelector('.volume-bar');
const volumeFill = document.getElementById('volumeFill');
const volumeHandle = document.getElementById('volumeHandle');

// Variables globales
let currentPlaylist = [];
let currentTrackIndex = 0;
let isPlaying = false;
let currentVolume = 0.7;

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Événements de recherche
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });

    // Événements du lecteur
    playPauseBtn.addEventListener('click', togglePlayPause);
    prevBtn.addEventListener('click', playPrevious);
    nextBtn.addEventListener('click', playNext);
    
    // Événements audio
    audioPlayer.addEventListener('loadedmetadata', updateDuration);
    audioPlayer.addEventListener('timeupdate', updateProgress);
    audioPlayer.addEventListener('ended', playNext);
    
    // Événements de la barre de progression
    progressBar.addEventListener('click', seekTo);
    
    // Événements du volume
    volumeBar.addEventListener('click', setVolume);
    audioPlayer.volume = currentVolume;
    updateVolumeDisplay();

    // Message de bienvenue avec animation
    animateWelcomeMessage();
}

function animateWelcomeMessage() {
    const welcomeIcon = document.querySelector('.welcome-message i');
    if (welcomeIcon) {
        welcomeIcon.style.animation = 'pulse 2s infinite';
    }
}

async function performSearch() {
    const query = searchInput.value.trim();
    if (!query) return;

    showLoading(true);
    hideWelcomeMessage();

    try {
        // Utilisation d'un proxy CORS pour éviter les erreurs CORS
        const response = await fetch(`${CORS_PROXY}${DEEZER_API_BASE}/search?q=${encodeURIComponent(query)}&limit=20`);
        
        if (!response.ok) {
            throw new Error(`Erreur HTTP: ${response.status}`);
        }

        const data = await response.json();
        displaySearchResults(data.data || []);
        
    } catch (error) {
        console.error('Erreur lors de la recherche:', error);
        
        // Fallback: utiliser des données de démonstration
        displayDemoResults(query);
    } finally {
        showLoading(false);
    }
}

function displayDemoResults(query) {
    // Données de démonstration pour éviter les problèmes de CORS
    const demoTracks = [
        {
            id: 1,
            title: "Bohemian Rhapsody",
            artist: { name: "Queen" },
            album: { 
                title: "A Night at the Opera",
                cover_medium: "https://via.placeholder.com/250x250/667eea/ffffff?text=Queen"
            },
            duration: 355,
            preview: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav"
        },
        {
            id: 2,
            title: "Imagine",
            artist: { name: "John Lennon" },
            album: { 
                title: "Imagine",
                cover_medium: "https://via.placeholder.com/250x250/764ba2/ffffff?text=Lennon"
            },
            duration: 183,
            preview: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav"
        },
        {
            id: 3,
            title: "Hotel California",
            artist: { name: "Eagles" },
            album: { 
                title: "Hotel California",
                cover_medium: "https://via.placeholder.com/250x250/ff6b6b/ffffff?text=Eagles"
            },
            duration: 391,
            preview: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav"
        },
        {
            id: 4,
            title: "Stairway to Heaven",
            artist: { name: "Led Zeppelin" },
            album: { 
                title: "Led Zeppelin IV",
                cover_medium: "https://via.placeholder.com/250x250/4ecdc4/ffffff?text=Zeppelin"
            },
            duration: 482,
            preview: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav"
        },
        {
            id: 5,
            title: "Sweet Child O' Mine",
            artist: { name: "Guns N' Roses" },
            album: { 
                title: "Appetite for Destruction",
                cover_medium: "https://via.placeholder.com/250x250/ff9f43/ffffff?text=GNR"
            },
            duration: 356,
            preview: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav"
        },
        {
            id: 6,
            title: "Billie Jean",
            artist: { name: "Michael Jackson" },
            album: { 
                title: "Thriller",
                cover_medium: "https://via.placeholder.com/250x250/a55eea/ffffff?text=MJ"
            },
            duration: 294,
            preview: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav"
        }
    ];

    // Filtrer les résultats en fonction de la recherche
    const filteredTracks = demoTracks.filter(track => 
        track.title.toLowerCase().includes(query.toLowerCase()) ||
        track.artist.name.toLowerCase().includes(query.toLowerCase()) ||
        track.album.title.toLowerCase().includes(query.toLowerCase())
    );

    displaySearchResults(filteredTracks.length > 0 ? filteredTracks : demoTracks);
}

function displaySearchResults(tracks) {
    currentPlaylist = tracks;
    
    if (tracks.length === 0) {
        tracksGrid.innerHTML = '<p class="no-results">Aucun résultat trouvé.</p>';
        resultsCount.textContent = '0 résultat';
    } else {
        tracksGrid.innerHTML = tracks.map((track, index) => createTrackCard(track, index)).join('');
        resultsCount.textContent = `${tracks.length} résultat${tracks.length > 1 ? 's' : ''}`;
    }

    showSearchResults();
}

function createTrackCard(track, index) {
    const duration = formatDuration(track.duration);
    const albumCover = track.album?.cover_medium || track.album?.cover || 'https://via.placeholder.com/250x250/667eea/ffffff?text=Music';
    
    return `
        <div class="track-card" onclick="playTrack(${index})">
            <div class="track-header">
                <div class="track-image">
                    <img src="${albumCover}" alt="${track.album?.title || 'Album'}" onerror="this.src='https://via.placeholder.com/250x250/667eea/ffffff?text=Music'">
                </div>
                <div class="track-info">
                    <h3>${escapeHtml(track.title)}</h3>
                    <p>${escapeHtml(track.artist?.name || 'Artiste inconnu')}</p>
                </div>
            </div>
            <div class="track-details">
                <span>${escapeHtml(track.album?.title || 'Album inconnu')}</span>
                <span>${duration}</span>
            </div>
            <button class="play-btn" onclick="event.stopPropagation(); playTrack(${index})">
                <i class="fas fa-play"></i>
            </button>
        </div>
    `;
}

function playTrack(index) {
    if (index < 0 || index >= currentPlaylist.length) return;

    currentTrackIndex = index;
    const track = currentPlaylist[index];

    // Mettre à jour l'interface du lecteur
    updatePlayerInfo(track);
    showPlayer();

    // Charger et jouer la piste
    if (track.preview) {
        audioPlayer.src = track.preview;
        audioPlayer.load();
        
        audioPlayer.addEventListener('canplay', function() {
            audioPlayer.play().then(() => {
                isPlaying = true;
                updatePlayPauseButton();
            }).catch(error => {
                console.error('Erreur lors de la lecture:', error);
                showNotification('Impossible de lire cette piste');
            });
        }, { once: true });
    } else {
        showNotification('Aperçu non disponible pour cette piste');
    }
}

function updatePlayerInfo(track) {
    const albumCover = track.album?.cover_medium || track.album?.cover || 'https://via.placeholder.com/250x250/667eea/ffffff?text=Music';
    
    currentTrackImage.src = albumCover;
    currentTrackImage.onerror = function() {
        this.src = 'https://via.placeholder.com/250x250/667eea/ffffff?text=Music';
    };
    
    currentTrackTitle.textContent = track.title;
    currentTrackArtist.textContent = track.artist?.name || 'Artiste inconnu';
}

function togglePlayPause() {
    if (audioPlayer.src) {
        if (isPlaying) {
            audioPlayer.pause();
            isPlaying = false;
        } else {
            audioPlayer.play().then(() => {
                isPlaying = true;
            }).catch(error => {
                console.error('Erreur lors de la lecture:', error);
            });
        }
        updatePlayPauseButton();
    }
}

function playPrevious() {
    if (currentTrackIndex > 0) {
        playTrack(currentTrackIndex - 1);
    }
}

function playNext() {
    if (currentTrackIndex < currentPlaylist.length - 1) {
        playTrack(currentTrackIndex + 1);
    } else {
        // Recommencer au début
        playTrack(0);
    }
}

function updatePlayPauseButton() {
    const icon = playPauseBtn.querySelector('i');
    if (isPlaying) {
        icon.className = 'fas fa-pause';
    } else {
        icon.className = 'fas fa-play';
    }
}

function updateDuration() {
    totalTime.textContent = formatTime(audioPlayer.duration);
}

function updateProgress() {
    if (audioPlayer.duration) {
        const progress = (audioPlayer.currentTime / audioPlayer.duration) * 100;
        progressFill.style.width = `${progress}%`;
        progressHandle.style.left = `${progress}%`;
        currentTime.textContent = formatTime(audioPlayer.currentTime);
    }
}

function seekTo(e) {
    if (audioPlayer.duration) {
        const rect = progressBar.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        audioPlayer.currentTime = percent * audioPlayer.duration;
    }
}

function setVolume(e) {
    const rect = volumeBar.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    currentVolume = Math.max(0, Math.min(1, percent));
    audioPlayer.volume = currentVolume;
    updateVolumeDisplay();
}

function updateVolumeDisplay() {
    const percent = currentVolume * 100;
    volumeFill.style.width = `${percent}%`;
    volumeHandle.style.left = `${percent}%`;
}

function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showLoading(show) {
    if (show) {
        loadingSpinner.classList.add('active');
    } else {
        loadingSpinner.classList.remove('active');
    }
}

function showSearchResults() {
    featuredContent.style.display = 'none';
    searchResults.classList.add('active');
}

function hideWelcomeMessage() {
    featuredContent.style.display = 'none';
}

function showPlayer() {
    playerContainer.classList.add('active');
}

function showNotification(message) {
    // Créer une notification simple
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(0, 0, 0, 0.8);
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Styles pour les animations de notification
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .no-results {
        text-align: center;
        color: rgba(255, 255, 255, 0.7);
        font-size: 1.2rem;
        padding: 2rem;
        grid-column: 1 / -1;
    }
`;
document.head.appendChild(style);

