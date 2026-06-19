'use strict';

const SONGS = [
  {
    id: 1,
    title: 'Neon Dreams',
    artist: 'Aurora Synth',
    album: 'Waves of Light · 2024',
    cover: 'album1.png',
    src: 'song1.mp3',
    color: '#a855f7',
  },
  {
    id: 2,
    title: 'Blazing Horizon',
    artist: 'Ember Skies',
    album: 'Solstice Sessions · 2024',
    cover: 'album2.png',
    src: 'song2.mp3',
    color: '#f97316',
  },
  {
    id: 3,
    title: 'Emerald Pulse',
    artist: 'Liquid Chrome',
    album: 'Cybernetic Jungle · 2023',
    cover: 'album3.png',
    src: 'song3.mp3',
    color: '#10b981',
  },
  {
    id: 4,
    title: 'Midnight Gold',
    artist: 'Jazz Neon',
    album: 'City Lights · 2024',
    cover: 'album4.png',
    src: 'song4.mp3',
    color: '#f59e0b',
  },
  {
    id: 5,
    title: 'Pink Reverie',
    artist: 'Dream Blossom',
    album: 'Floating Petals · 2024',
    cover: 'album5.png',
    src: 'song5.mp3',
    color: '#ec4899',
  },
  {
    id: 6,
    title: 'Starlight Echo',
    artist: 'Nova Choir',
    album: 'Galaxy 2025',
    cover: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=400&q=80',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    color: '#3b82f6',
  },
  {
    id: 7,
    title: 'Sunset Boulevard',
    artist: 'The Midnight',
    album: 'Endless Summer',
    cover: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&q=80',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    color: '#f43f5e',
  },
  {
    id: 8,
    title: 'Quantum Leap',
    artist: 'Data Stream',
    album: 'System Override',
    cover: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=400&q=80',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    color: '#8b5cf6',
  },
];

const state = {
  currentIndex: 0,
  isPlaying: false,
  isMuted: false,
  volume: 80,
  isShuffle: false,
  isRepeat: false,
  isAutoplay: true,
  likedSongs: new Set(),
  isSeeking: false,
  playlistVisible: true,
};

const $ = id => document.getElementById(id);

const dom = {
  audio:             $('audioPlayer'),
  albumArt:          $('albumArt'),
  albumWrapper:      $('albumWrapper'),
  songTitle:         $('songTitle'),
  songArtist:        $('songArtist'),
  songAlbum:         $('songAlbum'),
  songBadge:         $('songBadge'),
  songInfo:          document.querySelector('.song-info'),
  playerCard:        $('playerCard'),
  currentTime:       $('currentTime'),
  totalTime:         $('totalTime'),
  progressFill:      $('progressFill'),
  progressThumb:     $('progressThumb'),
  progressContainer: $('progressContainer'),
  volumeFill:        $('volumeFill'),
  volumeThumb:       $('volumeThumb'),
  volumeContainer:   $('volumeContainer'),
  volumeValue:       $('volumeValue'),
  playPauseBtn:      $('playPauseBtn'),
  playIcon:          $('playIcon'),
  pauseIcon:         $('pauseIcon'),
  prevBtn:           $('prevBtn'),
  nextBtn:           $('nextBtn'),
  likeBtn:           $('likeBtn'),
  shuffleBtn:        $('shuffleBtn'),
  repeatBtn:         $('repeatBtn'),
  autoplayBtn:       $('autoplayBtn'),
  muteBtn:           $('muteBtn'),
  volIcon:           $('volIcon'),
  volMuteIcon:       $('volMuteIcon'),
  playlist:          $('playlist'),
  playlistPanel:     $('playlistPanel'),
  togglePlaylistBtn: $('togglePlaylistBtn'),
  visualizer:        $('visualizer'),
  searchInput:       $('searchInput'),
  playlistCount:     $('playlistCount'),
};

function formatTime(seconds) {
  if (isNaN(seconds) || !isFinite(seconds)) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function setAccentColor(hex) {
  document.documentElement.style.setProperty('--primary', hex);
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  document.documentElement.style.setProperty('--primary-glow', `rgba(${r},${g},${b},0.4)`);
}

function renderPlaylist(filter = '') {
  dom.playlist.innerHTML = '';
  const query = filter.toLowerCase().trim();
  let count = 0;

  SONGS.forEach((song, idx) => {
    if (query && !song.title.toLowerCase().includes(query) && !song.artist.toLowerCase().includes(query)) return;
    count++;

    const li = document.createElement('li');
    li.className = 'playlist-item' + (idx === state.currentIndex ? ' active' : '');
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', idx === state.currentIndex ? 'true' : 'false');
    li.setAttribute('tabindex', '0');
    li.dataset.index = idx;

    li.innerHTML = `
      <img class="playlist-item-thumb" src="${song.cover}" alt="${song.title}" />
      <div class="playlist-item-info">
        <div class="playlist-item-title">${song.title}</div>
        <div class="playlist-item-artist">${song.artist}</div>
      </div>
      <div class="playlist-item-playing">
        <div style="display:flex;gap:2px;align-items:flex-end;">
          <div class="pip-bar"></div>
          <div class="pip-bar"></div>
          <div class="pip-bar"></div>
        </div>
      </div>
      <div class="playlist-item-duration" id="dur-${idx}">--:--</div>
    `;

    li.addEventListener('click', () => loadSong(idx, true));
    li.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); loadSong(idx, true); }
    });

    dom.playlist.appendChild(li);
  });

  dom.playlistCount.textContent = `${count} song${count !== 1 ? 's' : ''}`;
}

function loadSong(index, autoPlay = false) {
  state.currentIndex = clamp(index, 0, SONGS.length - 1);
  const song = SONGS[state.currentIndex];

  dom.audio.pause();
  dom.audio.src = song.src;
  dom.audio.load();
  dom.audio.volume = state.isMuted ? 0 : state.volume / 100;

  dom.albumArt.style.opacity = '0';
  setTimeout(() => {
    dom.albumArt.src = song.cover;
    dom.albumArt.style.opacity = '1';
  }, 200);

  dom.songInfo.classList.remove('animating');
  void dom.songInfo.offsetWidth;
  dom.songInfo.classList.add('animating');

  dom.songTitle.textContent = song.title;
  dom.songArtist.textContent = song.artist;
  dom.songAlbum.textContent = song.album;

  dom.currentTime.textContent = '0:00';
  dom.totalTime.textContent = '--:--';
  updateProgressUI(0);

  updateLikeUI();
  setAccentColor(song.color);
  renderPlaylist(dom.searchInput.value);

  if (autoPlay) {
    playAudio();
  } else if (state.isPlaying) {
    playAudio();
  } else {
    state.isPlaying = false;
    updatePlayUI();
  }
}

function playAudio() {
  const promise = dom.audio.play();
  if (promise !== undefined) {
    promise.then(() => {
      state.isPlaying = true;
      updatePlayUI();
    }).catch(err => {
      console.warn('Playback failed:', err);
      state.isPlaying = false;
      updatePlayUI();
    });
  } else {
    state.isPlaying = true;
    updatePlayUI();
  }
}

function pauseAudio() {
  dom.audio.pause();
  state.isPlaying = false;
  updatePlayUI();
}

function togglePlay() {
  if (state.isPlaying) {
    pauseAudio();
  } else {
    playAudio();
  }
}

function updatePlayUI() {
  if (state.isPlaying) {
    dom.playIcon.classList.add('hidden');
    dom.pauseIcon.classList.remove('hidden');
    dom.playPauseBtn.classList.add('is-playing');
    dom.playerCard.classList.add('playing');
    dom.visualizer.classList.add('active');
    dom.songBadge.textContent = 'NOW PLAYING';
  } else {
    dom.playIcon.classList.remove('hidden');
    dom.pauseIcon.classList.add('hidden');
    dom.playPauseBtn.classList.remove('is-playing');
    dom.playerCard.classList.remove('playing');
    dom.visualizer.classList.remove('active');
    dom.songBadge.textContent = 'PAUSED';
  }
}

function updateProgressUI(pct) {
  const p = clamp(pct, 0, 100);
  dom.progressFill.style.width = `${p}%`;
  dom.progressThumb.style.left = `${p}%`;
  dom.progressContainer.setAttribute('aria-valuenow', Math.round(p));
}

function setupAudioEvents() {
  const audio = dom.audio;

  audio.addEventListener('timeupdate', () => {
    if (state.isSeeking) return;
    if (!audio.duration || isNaN(audio.duration)) return;
    const pct = (audio.currentTime / audio.duration) * 100;
    updateProgressUI(pct);
    dom.currentTime.textContent = formatTime(audio.currentTime);
  });

  audio.addEventListener('loadedmetadata', () => {
    dom.totalTime.textContent = formatTime(audio.duration);
    const durEl = document.getElementById(`dur-${state.currentIndex}`);
    if (durEl) durEl.textContent = formatTime(audio.duration);
  });

  audio.addEventListener('ended', () => {
    state.isPlaying = false;
    if (state.isRepeat) {
      audio.currentTime = 0;
      playAudio();
    } else if (state.isAutoplay || state.isShuffle) {
      playNext();
    } else {
      updatePlayUI();
      updateProgressUI(100);
    }
  });

  audio.addEventListener('play', () => {
    state.isPlaying = true;
    updatePlayUI();
  });

  audio.addEventListener('pause', () => {
    state.isPlaying = false;
    updatePlayUI();
  });

  audio.addEventListener('waiting', () => {
    dom.songBadge.textContent = 'LOADING…';
  });

  audio.addEventListener('canplay', () => {
    dom.songBadge.textContent = state.isPlaying ? 'NOW PLAYING' : 'PAUSED';
  });
}

function playNext() {
  let nextIdx;
  if (state.isShuffle) {
    const others = SONGS.map((_, i) => i).filter(i => i !== state.currentIndex);
    nextIdx = others[Math.floor(Math.random() * others.length)];
  } else {
    nextIdx = (state.currentIndex + 1) % SONGS.length;
  }
  loadSong(nextIdx, true);
}

function playPrev() {
  if (dom.audio.currentTime > 3) {
    dom.audio.currentTime = 0;
  } else {
    const prevIdx = (state.currentIndex - 1 + SONGS.length) % SONGS.length;
    loadSong(prevIdx, state.isPlaying);
  }
}

function setVolume(pct) {
  state.volume = clamp(pct, 0, 100);
  if (state.volume > 0 && state.isMuted) {
    state.isMuted = false;
    updateMuteUI();
  }
  dom.audio.volume = state.volume / 100;
  dom.volumeFill.style.width = `${state.volume}%`;
  dom.volumeThumb.style.left = `${state.volume}%`;
  dom.volumeValue.textContent = `${Math.round(state.volume)}%`;
  dom.volumeContainer.setAttribute('aria-valuenow', Math.round(state.volume));
}

function toggleMute() {
  state.isMuted = !state.isMuted;
  updateMuteUI();
  if (state.isMuted) {
    dom.audio.volume = 0;
    dom.volumeFill.style.width = '0%';
    dom.volumeThumb.style.left = '0%';
    dom.volumeValue.textContent = '0%';
  } else {
    setVolume(state.volume);
  }
}

function updateMuteUI() {
  if (state.isMuted) {
    dom.volIcon.classList.add('hidden');
    dom.volMuteIcon.classList.remove('hidden');
  } else {
    dom.volIcon.classList.remove('hidden');
    dom.volMuteIcon.classList.add('hidden');
  }
}

function toggleShuffle() {
  state.isShuffle = !state.isShuffle;
  dom.shuffleBtn.classList.toggle('active', state.isShuffle);
}

function toggleRepeat() {
  state.isRepeat = !state.isRepeat;
  dom.audio.loop = state.isRepeat;
  dom.repeatBtn.classList.toggle('active', state.isRepeat);
}

function toggleAutoplay() {
  state.isAutoplay = !state.isAutoplay;
  dom.autoplayBtn.classList.toggle('active', state.isAutoplay);
}

function toggleLike() {
  const id = SONGS[state.currentIndex].id;
  if (state.likedSongs.has(id)) {
    state.likedSongs.delete(id);
  } else {
    state.likedSongs.add(id);
    dom.likeBtn.style.transform = 'scale(1.4)';
    setTimeout(() => dom.likeBtn.style.transform = '', 300);
  }
  updateLikeUI();
}

function updateLikeUI() {
  const id = SONGS[state.currentIndex].id;
  dom.likeBtn.classList.toggle('liked', state.likedSongs.has(id));
}

function setupProgressDrag() {
  let dragging = false;

  function seek(clientX) {
    const rect = dom.progressContainer.getBoundingClientRect();
    const pct = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
    updateProgressUI(pct);
    if (dom.audio.duration && !isNaN(dom.audio.duration)) {
      dom.currentTime.textContent = formatTime((pct / 100) * dom.audio.duration);
    }
  }

  function commitSeek(clientX) {
    const rect = dom.progressContainer.getBoundingClientRect();
    const pct = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
    if (dom.audio.duration && !isNaN(dom.audio.duration)) {
      dom.audio.currentTime = (pct / 100) * dom.audio.duration;
    }
  }

  dom.progressContainer.addEventListener('mousedown', e => {
    dragging = true;
    state.isSeeking = true;
    seek(e.clientX);
  });
  dom.progressContainer.addEventListener('touchstart', e => {
    dragging = true;
    state.isSeeking = true;
    seek(e.touches[0].clientX);
  }, { passive: true });

  window.addEventListener('mousemove', e => { if (dragging) seek(e.clientX); });
  window.addEventListener('touchmove', e => { if (dragging) seek(e.touches[0].clientX); });

  window.addEventListener('mouseup', e => {
    if (dragging) { commitSeek(e.clientX); dragging = false; state.isSeeking = false; }
  });
  window.addEventListener('touchend', e => {
    if (dragging) {
      if (e.changedTouches.length) commitSeek(e.changedTouches[0].clientX);
      dragging = false;
      state.isSeeking = false;
    }
  });
}

function setupVolumeDrag() {
  let dragging = false;

  function changeVol(clientX) {
    const rect = dom.volumeContainer.getBoundingClientRect();
    const pct = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
    setVolume(pct);
  }

  dom.volumeContainer.addEventListener('mousedown', e => { dragging = true; changeVol(e.clientX); });
  dom.volumeContainer.addEventListener('touchstart', e => { dragging = true; changeVol(e.touches[0].clientX); }, { passive: true });

  window.addEventListener('mousemove', e => { if (dragging) changeVol(e.clientX); });
  window.addEventListener('touchmove', e => { if (dragging) changeVol(e.touches[0].clientX); });

  window.addEventListener('mouseup', () => { dragging = false; });
  window.addEventListener('touchend', () => { dragging = false; });
}

function setupKeyboard() {
  window.addEventListener('keydown', e => {
    if (e.target === dom.searchInput) return;
    switch (e.code) {
      case 'Space':      e.preventDefault(); togglePlay(); break;
      case 'ArrowRight': e.preventDefault(); playNext(); break;
      case 'ArrowLeft':  e.preventDefault(); playPrev(); break;
      case 'ArrowUp':    e.preventDefault(); setVolume(state.volume + 5); break;
      case 'ArrowDown':  e.preventDefault(); setVolume(state.volume - 5); break;
      case 'KeyM':       toggleMute(); break;
      case 'KeyL':       toggleLike(); break;
      case 'KeyS':       toggleShuffle(); break;
      case 'KeyR':       toggleRepeat(); break;
    }
  });
}

function togglePlaylist() {
  state.playlistVisible = !state.playlistVisible;
  dom.playlistPanel.classList.toggle('hidden', !state.playlistVisible);
}

function setupSearch() {
  dom.searchInput.addEventListener('input', () => {
    renderPlaylist(dom.searchInput.value);
  });
}

function init() {
  renderPlaylist();

  const first = SONGS[0];
  dom.audio.src = first.src;
  dom.audio.preload = 'metadata';
  dom.audio.volume = 0.8;

  dom.songTitle.textContent  = first.title;
  dom.songArtist.textContent = first.artist;
  dom.songAlbum.textContent  = first.album;
  dom.albumArt.src           = first.cover;
  setAccentColor(first.color);

  setupAudioEvents();
  setVolume(80);

  dom.playPauseBtn.addEventListener('click', togglePlay);
  dom.prevBtn.addEventListener('click', playPrev);
  dom.nextBtn.addEventListener('click', playNext);
  dom.likeBtn.addEventListener('click', toggleLike);
  dom.shuffleBtn.addEventListener('click', toggleShuffle);
  dom.repeatBtn.addEventListener('click', toggleRepeat);
  dom.autoplayBtn.addEventListener('click', toggleAutoplay);
  dom.muteBtn.addEventListener('click', toggleMute);
  dom.togglePlaylistBtn.addEventListener('click', togglePlaylist);

  setupProgressDrag();
  setupVolumeDrag();
  setupKeyboard();
  setupSearch();

  dom.autoplayBtn.classList.add('active');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
