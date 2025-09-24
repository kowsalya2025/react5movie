import React, { useState, useEffect, useContext, createContext, lazy, Suspense } from 'react';
import { Search, Heart, Star, Calendar, Clock, Film, ChevronLeft, ChevronRight, Home, Bookmark } from 'lucide-react';

// Mock API service to simulate Axios requests
const movieAPI = {
  search: async (query, page = 1) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Mock movie data
    const mockMovies = [
      {
        id: 1,
        title: "The Matrix",
        year: "1999",
        poster: "https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=300&h=400&fit=crop",
        rating: 8.7,
        runtime: "136 min",
        genre: "Action, Sci-Fi",
        plot: "A computer programmer discovers reality as he knows it is a simulation."
      },
      {
        id: 2,
        title: "Inception",
        year: "2010",
        poster: "https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=300&h=400&fit=crop",
        rating: 8.8,
        runtime: "148 min",
        genre: "Action, Thriller",
        plot: "A thief enters people's dreams to steal secrets from their subconscious."
      },
      {
        id: 3,
        title: "Interstellar",
        year: "2014",
        poster: "https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=300&h=400&fit=crop",
        rating: 8.6,
        runtime: "169 min",
        genre: "Drama, Sci-Fi",
        plot: "A team of explorers travel through a wormhole in space."
      },
      {
        id: 4,
        title: "The Dark Knight",
        year: "2008",
        poster: "https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=300&h=400&fit=crop",
        rating: 9.0,
        runtime: "152 min",
        genre: "Action, Crime",
        plot: "Batman faces his greatest challenge when the Joker wreaks havoc on Gotham."
      },
      {
        id: 5,
        title: "Pulp Fiction",
        year: "1994",
        poster: "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=300&h=400&fit=crop",
        rating: 8.9,
        runtime: "154 min",
        genre: "Crime, Drama",
        plot: "The lives of two mob hitmen, a boxer, and others intertwine."
      },
      {
        id: 6,
        title: "Avatar",
        year: "2009",
        poster: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=300&h=400&fit=crop",
        rating: 7.8,
        runtime: "162 min",
        genre: "Action, Adventure",
        plot: "A paraplegic Marine is sent to the moon Pandora on a unique mission."
      }
    ];

    // Filter based on search query
    const filteredMovies = query 
      ? mockMovies.filter(movie => 
          movie.title.toLowerCase().includes(query.toLowerCase())
        )
      : mockMovies;

    // Simulate pagination
    const moviesPerPage = 3;
    const startIndex = (page - 1) * moviesPerPage;
    const endIndex = startIndex + moviesPerPage;
    const paginatedMovies = filteredMovies.slice(startIndex, endIndex);

    return {
      movies: paginatedMovies,
      totalResults: filteredMovies.length,
      totalPages: Math.ceil(filteredMovies.length / moviesPerPage),
      currentPage: page
    };
  },

  getMovieDetails: async (id) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const movies = await movieAPI.search('');
    return movies.movies.find(movie => movie.id === parseInt(id));
  }
};

// Context API for managing favorites and global state
const MovieContext = createContext();

const MovieProvider = ({ children }) => {
  const [favorites, setFavorites] = useState([]);
  const [currentRoute, setCurrentRoute] = useState('home');
  const [selectedMovieId, setSelectedMovieId] = useState(null);

  const addToFavorites = (movie) => {
    setFavorites(prev => {
      if (prev.find(fav => fav.id === movie.id)) {
        return prev;
      }
      return [...prev, movie];
    });
  };

  const removeFromFavorites = (movieId) => {
    setFavorites(prev => prev.filter(movie => movie.id !== movieId));
  };

  const isFavorite = (movieId) => {
    return favorites.some(movie => movie.id === movieId);
  };

  return (
    <MovieContext.Provider value={{
      favorites,
      addToFavorites,
      removeFromFavorites,
      isFavorite,
      currentRoute,
      setCurrentRoute,
      selectedMovieId,
      setSelectedMovieId
    }}>
      {children}
    </MovieContext.Provider>
  );
};

// Custom Hook for API calls
const useMovieAPI = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const searchMovies = async (query, page = 1) => {
    setLoading(true);
    setError(null);
    try {
      const result = await movieAPI.search(query, page);
      return result;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getMovieDetails = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const movie = await movieAPI.getMovieDetails(id);
      return movie;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { searchMovies, getMovieDetails, loading, error };
};

// Custom Hook for pagination
const usePagination = (initialPage = 1) => {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(1);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const nextPage = () => goToPage(currentPage + 1);
  const prevPage = () => goToPage(currentPage - 1);

  const resetPagination = () => {
    setCurrentPage(1);
    setTotalPages(1);
  };

  return {
    currentPage,
    totalPages,
    setTotalPages,
    goToPage,
    nextPage,
    prevPage,
    resetPagination
  };
};

// Lazy loaded components
const MovieCard = lazy(() => Promise.resolve({ 
  default: ({ movie }) => {
    const { addToFavorites, removeFromFavorites, isFavorite, setCurrentRoute, setSelectedMovieId } = useContext(MovieContext);
    
    const handleFavoriteClick = (e) => {
      e.stopPropagation();
      if (isFavorite(movie.id)) {
        removeFromFavorites(movie.id);
      } else {
        addToFavorites(movie);
      }
    };

    const handleMovieClick = () => {
      setSelectedMovieId(movie.id);
      setCurrentRoute('details');
    };

    return (
      <div 
        className="bg-gray-800 rounded-lg shadow-lg overflow-hidden transform transition-all duration-300 hover:scale-105 hover:shadow-xl cursor-pointer border border-gray-700"
        onClick={handleMovieClick}
      >
        <div className="relative">
          <img 
            src={movie.poster} 
            alt={movie.title}
            className="w-full h-64 object-cover"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1489599808323-60ea7e54f498?w=300&h=400&fit=crop';
            }}
          />
          <button
            onClick={handleFavoriteClick}
            className={`absolute top-2 right-2 p-2 rounded-full transition-colors ${
              isFavorite(movie.id) 
                ? 'bg-red-500 text-white' 
                : 'bg-white text-gray-600 hover:text-red-500'
            }`}
          >
            <Heart size={20} fill={isFavorite(movie.id) ? 'currentColor' : 'none'} />
          </button>
        </div>
        <div className="p-4">
          <h3 className="text-lg font-bold text-white mb-2 line-clamp-2">{movie.title}</h3>
          <div className="flex items-center justify-between text-sm text-gray-300 mb-2">
            <span className="flex items-center gap-1">
              <Calendar size={16} />
              {movie.year}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={16} />
              {movie.runtime}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-yellow-500">
              <Star size={16} fill="currentColor" />
              {movie.rating}
            </span>
            <span className="text-xs text-gray-400">{movie.genre}</span>
          </div>
        </div>
      </div>
    );
  }
}));

const SearchPage = () => {
  const [query, setQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  const { searchMovies, loading, error } = useMovieAPI();
  const { currentPage, totalPages, setTotalPages, goToPage, nextPage, prevPage, resetPagination } = usePagination();

  const handleSearch = async (searchQuery = query, page = 1) => {
    if (searchQuery.trim()) {
      const result = await searchMovies(searchQuery, page);
      if (result) {
        setMovies(result.movies);
        setTotalResults(result.totalResults);
        setTotalPages(result.totalPages);
      }
    } else {
      // Load default movies when search is empty
      const result = await searchMovies('', page);
      if (result) {
        setMovies(result.movies);
        setTotalResults(result.totalResults);
        setTotalPages(result.totalPages);
      }
    }
  };

  useEffect(() => {
    handleSearch('', 1);
  }, []);

  useEffect(() => {
    if (query) {
      handleSearch(query, currentPage);
    } else {
      handleSearch('', currentPage);
    }
  }, [currentPage]);

  const handleSubmit = (e) => {
    e.preventDefault();
    resetPagination();
    handleSearch(query, 1);
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">Movie Search</h1>
        <div onSubmit={handleSubmit} className="flex gap-4 max-w-2xl mx-auto">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search for movies..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
            disabled={loading}
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          Error: {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <>
          {totalResults > 0 && (
            <p className="text-gray-600 mb-6">
              Found {totalResults} movie{totalResults !== 1 ? 's' : ''}
              {query && ` for "${query}"`}
            </p>
          )}

          <Suspense fallback={<div className="text-center py-4">Loading movies...</div>}>
            <div className="grid grid-cols-3 gap-6 mb-8">
              {movies.map(movie => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          </Suspense>

          {movies.length === 0 && !loading && (
            <div className="text-center py-12">
              <Film size={64} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-500 text-lg">No movies found</p>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4">
              <button
                onClick={prevPage}
                disabled={currentPage === 1}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                <ChevronLeft size={20} />
                Previous
              </button>

              <div className="flex gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => goToPage(page)}
                    className={`px-3 py-2 rounded-lg ${
                      currentPage === page
                        ? 'bg-blue-500 text-white'
                        : 'border border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <button
                onClick={nextPage}
                disabled={currentPage === totalPages}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Next
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

const FavoritesPage = () => {
  const { favorites, setCurrentRoute, setSelectedMovieId } = useContext(MovieContext);

  const handleMovieClick = (movieId) => {
    setSelectedMovieId(movieId);
    setCurrentRoute('details');
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">My Favorites</h1>
      
      {favorites.length === 0 ? (
        <div className="text-center py-12">
          <Heart size={64} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-500 text-lg mb-4">No favorite movies yet</p>
          <button
            onClick={() => setCurrentRoute('home')}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Browse Movies
          </button>
        </div>
      ) : (
        <Suspense fallback={<div className="text-center py-4">Loading favorites...</div>}>
          <div className="grid grid-cols-3 gap-6">
            {favorites.map(movie => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        </Suspense>
      )}
    </div>
  );
};

const MovieDetailsPage = () => {
  const { selectedMovieId, setCurrentRoute } = useContext(MovieContext);
  const { getMovieDetails, loading, error } = useMovieAPI();
  const [movie, setMovie] = useState(null);

  useEffect(() => {
    if (selectedMovieId) {
      getMovieDetails(selectedMovieId).then(movieData => {
        setMovie(movieData);
      });
    }
  }, [selectedMovieId]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center py-12">
          <p className="text-red-500 mb-4">Movie not found</p>
          <button
            onClick={() => setCurrentRoute('home')}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Back to Search
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <button
        onClick={() => setCurrentRoute('home')}
        className="mb-6 flex items-center gap-2 text-blue-500 hover:text-blue-700 transition-colors"
      >
        <ChevronLeft size={20} />
        Back to Movies
      </button>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="md:flex">
          <div className="md:w-1/3">
            <img 
              src={movie.poster} 
              alt={movie.title}
              className="w-full h-96 md:h-full object-cover"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1489599808323-60ea7e54f498?w=300&h=400&fit=crop';
              }}
            />
          </div>
          <div className="md:w-2/3 p-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-4">{movie.title}</h1>
            
            <div className="flex flex-wrap gap-4 mb-6">
              <span className="flex items-center gap-1 text-yellow-500">
                <Star size={20} fill="currentColor" />
                {movie.rating}/10
              </span>
              <span className="flex items-center gap-1 text-gray-600">
                <Calendar size={20} />
                {movie.year}
              </span>
              <span className="flex items-center gap-1 text-gray-600">
                <Clock size={20} />
                {movie.runtime}
              </span>
            </div>

            <div className="mb-6">
              <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                {movie.genre}
              </span>
            </div>

            <div className="mb-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Plot</h3>
              <p className="text-gray-600 leading-relaxed">{movie.plot}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Simple router component
const Router = () => {
  const { currentRoute } = useContext(MovieContext);

  switch (currentRoute) {
    case 'favorites':
      return <FavoritesPage />;
    case 'details':
      return <MovieDetailsPage />;
    default:
      return <SearchPage />;
  }
};

// Navigation component
const Navigation = () => {
  const { currentRoute, setCurrentRoute, favorites } = useContext(MovieContext);

  const navItems = [
    { id: 'home', label: 'Search', icon: Home },
    { id: 'favorites', label: 'Favorites', icon: Bookmark, badge: favorites.length }
  ];

  return (
    <nav className="bg-gray-800 shadow-sm border-b border-gray-700">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Film className="text-blue-500" size={24} />
            <span className="text-xl font-bold text-white">MovieFinder</span>
          </div>
          
          <div className="flex space-x-4">
            {navItems.map(({ id, label, icon: Icon, badge }) => (
              <button
                key={id}
                onClick={() => setCurrentRoute(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors relative ${
                  currentRoute === id
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Icon size={20} />
                {label}
                {badge > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

// Main App component
const App = () => {
  return (
    <MovieProvider>
      <style>{`
        :root {
          font-family: system-ui, Avenir, Helvetica, Arial, sans-serif;
          line-height: 1.5;
          font-weight: 400;
          color-scheme: light dark;
          color: rgba(255, 255, 255, 0.87);
          background-color: #242424;
          font-synthesis: none;
          text-rendering: optimizeLegibility;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        a {
          font-weight: 500;
          color: #646cff;
          text-decoration: inherit;
        }
        a:hover {
          color: #535bf2;
        }

        body {
          margin: 0;
          min-height: 100vh;
          background-color: #242424;
        }

        h1 {
          font-size: 3.2em;
          line-height: 1.1;
        }

        @media (prefers-color-scheme: light) {
          :root {
            color: #213547;
            background-color: #ffffff;
          }
          a:hover {
            color: #747bff;
          }
          body {
            background-color: #ffffff;
          }
        }
      `}</style>
      <div className="min-h-screen bg-gray-900 dark:bg-gray-900 text-white">
        <Navigation />
        <Router />
      </div>
    </MovieProvider>
  );
};

export default App;
