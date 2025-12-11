const API_URL = 'http://localhost:3000/movies';
const movieListDiv = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('add-movie-form');

let allMovies = [];

// Escape HTML to prevent breaking DOM
function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Render movies
function renderMovies(moviesToDisplay) {
  movieListDiv.innerHTML = '';

  if (!moviesToDisplay || moviesToDisplay.length === 0) {
    movieListDiv.innerHTML = '<p class="empty-note">No movies found matching your criteria.</p>';
    return;
  }

  moviesToDisplay.forEach(movie => {
    const item = document.createElement('div');
    item.className = 'movie-item';

    const info = document.createElement('div');
    info.className = 'movie-info';

    const title = document.createElement('div');
    title.innerHTML = `<strong>${escapeHtml(movie.title)}</strong> (${movie.year}) - ${escapeHtml(movie.genre)}`;
    info.appendChild(title);

    const actions = document.createElement('div');
    actions.className = 'movie-actions';

    // Edit Button
    const editBtn = document.createElement('button');
    editBtn.className = 'btn-edit';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => editMoviePrompt(movie));

    // Delete Button
    const delBtn = document.createElement('button');
    delBtn.className = 'btn-delete';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', () => {
      if (confirm(`Delete "${movie.title}"?`)) deleteMovie(movie.id);
    });

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    item.appendChild(info);
    item.appendChild(actions);

    movieListDiv.appendChild(item);
  });
}

// Fetch (READ)
function fetchMovies() {
  fetch(API_URL)
    .then(res => {
      if (!res.ok) throw new Error('Network error');
      return res.json();
    })
    .then(movies => {
      allMovies = Array.isArray(movies) ? movies : [];
      renderMovies(allMovies);
    })
    .catch(err => {
      console.error('Fetch error:', err);
      movieListDiv.innerHTML = '<p class="empty-note">Could not fetch movies. Is json-server running?</p>';
    });
}

// Search
searchInput.addEventListener('input', function () {
  const term = searchInput.value.trim().toLowerCase();
  if (!term) {
    renderMovies(allMovies);
    return;
  }

  const filtered = allMovies.filter(m =>
    (m.title || '').toLowerCase().includes(term) ||
    (m.genre || '').toLowerCase().includes(term)
  );

  renderMovies(filtered);
});

// Create (POST)
form.addEventListener('submit', function (e) {
  e.preventDefault();

  const newMovie = {
    title: document.getElementById('title').value.trim(),
    genre: document.getElementById('genre').value.trim() || 'Unknown',
    year: parseInt(document.getElementById('year').value, 10)
  };

  if (!newMovie.title || !newMovie.year) {
    alert('Please provide a title and a valid year.');
    return;
  }

  fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newMovie)
  })
    .then(res => {
      if (!res.ok) throw new Error('Add failed');
      return res.json();
    })
    .then(() => {
      form.reset();
      fetchMovies();
    })
    .catch(err => {
      console.error('Add error:', err);
      alert('Failed to add movie.');
    });
});

// Edit (prompt)
function editMoviePrompt(movie) {
  const newTitle = prompt('Enter newTitle:', movie.title);
  if (newTitle === null) return;

  const newYear = prompt('Enter new Year:', movie.year);
  if (newYear === null) return;

  const newGenre = prompt('Enter new Genre:', movie.genre);
  if (newGenre === null) return;

  const yearNum = parseInt(newYear, 10);

  if (!newTitle.trim() || Number.isNaN(yearNum)) {
    alert('Invalid title or year.');
    return;
  }

  const updated = {
    id: movie.id,
    title: newTitle.trim(),
    year: yearNum,
    genre: newGenre.trim() || 'Unknown'
  };

  updateMovie(movie.id, updated);
}

// Update (PUT)
function updateMovie(id, updatedMovieData) {
  fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updatedMovieData)
  })
    .then(res => {
      if (!res.ok) throw new Error('Update failed');
      return res.json();
    })
    .then(() => fetchMovies())
    .catch(err => {
      console.error('Update error:', err);
      alert('Failed to update movie.');
    });
}

// Delete
function deleteMovie(id) {
  fetch(`${API_URL}/${id}`, { method: 'DELETE' })
    .then(res => {
      if (!res.ok) throw new Error('Delete failed');
      fetchMovies();
    })
    .catch(err => {
      console.error('Delete error:', err);
      alert('Failed to delete movie.');
    });
}

// Initial load
fetchMovies();
