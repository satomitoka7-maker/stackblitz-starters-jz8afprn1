'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Star, Trash2, Check, Heart, Play, Film, Award, Clock, Sparkles, Plus, X } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Movie {
  id: string;
  title: string;
  posterPath: string;
  year: string;
  runtime: number;
  genres: string[];
  imdbRating: number;
  overview: string;
  isFavorite?: boolean;
  personalRating?: number;
  personalNote?: string;
  dateWatched?: string;
}

export default function MovieVault() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Movie[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [watchlist, setWatchlist] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('my-watchlist');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
    useEffect(() => {
      localStorage.setItem('my-watchlist', JSON.stringify(watchlist));
    }, [watchlist]);
  });
  const [watchedList, setWatchedList] = useState<Movie[]>([]);
  const [selectedRandomMovie, setSelectedRandomMovie] = useState<Movie | null>(null);
  const [isRandomModalOpen, setIsRandomModalOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'favorites'>('all');

  // Local state search mock to allow beautiful immediate local testing without API keys configured yet!
 // Real-time Search using the TMDB global database
 useEffect(() => {
  if (searchQuery.trim().length < 2) {
    setSearchResults([]);
    return;
  }

  const delayDebounceFn = setTimeout(async () => {
    const TMDB_KEY = 'a868ef947bee482ea3a783a3f4b1a0f1'; // <--- PASTE YOUR API KEY HERE
    const url = `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_KEY}&query=${encodeURIComponent(searchQuery)}&language=en-US&page=1`;

    try {
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.results) {
        const formatted: Movie[] = data.results.slice(0, 5).map((movie: any) => ({
          id: movie.id.toString(),
          title: movie.title,
          posterPath: movie.poster_path 
            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` 
            : 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=500', // Fallback image if poster is missing
          year: movie.release_date ? movie.release_date.split('-')[0] : 'N/A',
          runtime: 120, // Default fallback runtime as basic search endpoint doesn't return runtimes directly
          genres: ['Movie'],
          imdbRating: parseFloat((movie.vote_average || 0).toFixed(1)),
          overview: movie.overview || 'No description available.',
        }));
        setSearchResults(formatted);
      }
    } catch (error) {
      console.error('Error fetching from TMDB:', error);
    }
  }, 300); // 300ms debounce prevents hitting the API on every single keystroke

  return () => clearTimeout(delayDebounceFn);
}, [searchQuery]);

  // Calculations
  const displayedWatchlist = activeFilter === 'favorites' ? watchlist.filter(m => m.isFavorite) : watchlist;
  const displayedWatched = activeFilter === 'favorites' ? watchedList.filter(m => m.isFavorite) : watchedList;

  const totalWatched = watchedList.length;
  const avgPersonalRating = totalWatched 
    ? (watchedList.reduce((acc, curr) => acc + (curr.personalRating || 0), 0) / totalWatched).toFixed(1) 
    : '0.0';
  const totalMinutes = watchedList.reduce((acc, curr) => acc + (curr.runtime || 0), 0);
  const hoursWatched = Math.floor(totalMinutes / 60);

  const addToWatchlist = (movie: Movie) => {
    if (watchlist.some(m => m.id === movie.id)) return;
    setWatchlist([...watchlist, movie]);
    setSearchQuery('');
    setSearchResults([]);
  };

  const moveToWatched = (movie: Movie) => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.8 },
      colors: ['#8B0000', '#B11226', '#ffffff']
    });

    setWatchlist(watchlist.filter(m => m.id !== movie.id));
    setWatchedList([...watchedList, { 
      ...movie, 
      personalRating: 5, 
      dateWatched: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) 
    }]);
  };

  const toggleFavorite = (id: string, listType: 'watchlist' | 'watched') => {
    if (listType === 'watchlist') {
      setWatchlist(watchlist.map(m => m.id === id ? { ...m, isFavorite: !m.isFavorite } : m));
    } else {
      setWatchedList(watchedList.map(m => m.id === id ? { ...m, isFavorite: !m.isFavorite } : m));
    }
  };

  const removeMovie = (id: string, listType: 'watchlist' | 'watched') => {
    if (listType === 'watchlist') {
      setWatchlist(watchlist.filter(m => m.id !== id));
    } else {
      setWatchedList(watchedList.filter(m => m.id !== id));
    }
  };

  const pickRandomMovie = () => {
    if (watchlist.length === 0) return;
    const randomIndex = Math.floor(Math.random() * watchlist.length);
    setSelectedRandomMovie(watchlist[randomIndex]);
    setIsRandomModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-vaultBlack text-white font-sans pb-16 selection:bg-vaultCrimson">
      {/* Navigation */}
      <nav className="border-b border-white/5 bg-vaultBlack/90 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1 className="text-xl md:text-2xl font-bold tracking-tight flex items-center gap-3">
          <span>🎬</span> Hidaya & Yasmine's Movie Vault
        </h1>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setActiveFilter(activeFilter === 'all' ? 'favorites' : 'all')}
            className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wide border transition flex items-center gap-1.5 ${
              activeFilter === 'favorites' 
                ? 'bg-vaultCrimson border-vaultBurgundy text-white' 
                : 'border-white/10 hover:bg-white/5'
            }`}
          >
            <Heart className="w-3.5 h-3.5 fill-current" /> Favorites Filter
          </button>
          <button 
            onClick={pickRandomMovie}
            disabled={watchlist.length === 0}
            className="flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold bg-gradient-to-r from-vaultCrimson to-vaultBurgundy hover:brightness-110 transition disabled:opacity-30 disabled:pointer-events-none tracking-wide"
          >
            <Sparkles className="w-3.5 h-3.5" /> Pick Tonight's Movie
          </button>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 md:px-8 mt-10 space-y-12">
        {/* Real-time Stats Grid */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-vaultCharcoal/40 border border-white/5 rounded-2xl p-5">
            <p className="text-[10px] text-white/40 uppercase tracking-widest font-semibold">Movies Watched</p>
            <h3 className="text-2xl font-extrabold mt-1">{totalWatched}</h3>
          </div>
          <div className="bg-vaultCharcoal/40 border border-white/5 rounded-2xl p-5">
            <p className="text-[10px] text-white/40 uppercase tracking-widest font-semibold">In Watchlist</p>
            <h3 className="text-2xl font-extrabold mt-1">{watchlist.length}</h3>
          </div>
          <div className="bg-vaultCharcoal/40 border border-white/5 rounded-2xl p-5">
            <p className="text-[10px] text-white/40 uppercase tracking-widest font-semibold">Hours Logged</p>
            <h3 className="text-2xl font-extrabold mt-1">{hoursWatched}</h3>
          </div>
          <div className="bg-vaultCharcoal/40 border border-white/5 rounded-2xl p-5">
            <p className="text-[10px] text-white/40 uppercase tracking-widest font-semibold">Avg rating</p>
            <h3 className="text-2xl font-extrabold mt-1 flex items-center gap-1.5">
              {avgPersonalRating} <Star className="w-4 h-4 text-yellow-500 fill-current" />
            </h3>
          </div>
        </section>

        {/* Dynamic Search Container */}
        <section className="relative max-w-xl mx-auto z-30">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search modern titles to build your vault... (e.g., Dune)" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-vaultCharcoal/80 border border-white/10 rounded-full py-3.5 pl-12 pr-6 text-sm text-white focus:outline-none focus:border-vaultBurgundy focus:ring-1 focus:ring-vaultBurgundy transition placeholder:text-white/30"
            />
          </div>

          {/* Autocomplete Dropdown List */}
          <AnimatePresence>
            {searchResults.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute top-14 left-0 w-full bg-vaultCharcoal border border-white/10 rounded-2xl overflow-hidden shadow-2xl"
              >
                {searchResults.map((movie) => (
                  <div 
                    key={movie.id}
                    onClick={() => addToWatchlist(movie)}
                    className="flex items-center gap-4 p-3.5 hover:bg-white/5 cursor-pointer border-b border-white/5 last:border-0 transition"
                  >
                    <img src={movie.posterPath} alt={movie.title} className="w-10 h-14 object-cover rounded" />
                    <div>
                      <h4 className="font-semibold text-sm">{movie.title}</h4>
                      <p className="text-xs text-white/40">{movie.year} • {movie.genres.join(', ')}</p>
                    </div>
                    <Plus className="w-4 h-4 ml-auto text-white/40" />
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Watchlist Board */}
        <section>
          <h2 className="text-sm font-bold tracking-widest uppercase text-white/40 mb-6 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-vaultCrimson"></span> Watchlist
          </h2>
          {displayedWatchlist.length === 0 ? (
            <div className="h-44 border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center text-white/30">
              <span className="text-2xl mb-1">🍿</span>
              <p className="text-xs">No movies in your watchlist yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {displayedWatchlist.map((movie) => (
                <motion.div 
                  layout
                  key={movie.id}
                  className="group bg-vaultCharcoal/30 border border-white/5 rounded-2xl overflow-hidden hover:border-white/20 transition duration-300"
                >
                  <div className="relative aspect-[2/3] overflow-hidden">
                    <img src={movie.posterPath} alt={movie.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent opacity-0 group-hover:opacity-100 transition duration-300 flex items-end p-3 gap-2">
                      <button 
                        onClick={() => moveToWatched(movie)}
                        className="p-2 bg-white text-black rounded-lg hover:bg-white/80 transition"
                        title="Mark Watched"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => toggleFavorite(movie.id, 'watchlist')}
                        className={`p-2 rounded-lg border border-white/10 hover:bg-white/10 transition ${movie.isFavorite ? 'bg-vaultCrimson/40 text-red-500' : 'text-white'}`}
                      >
                        <Heart className="w-4 h-4 fill-current" />
                      </button>
                      <button 
                        onClick={() => removeMovie(movie.id, 'watchlist')}
                        className="p-2 bg-red-900/40 text-red-400 rounded-lg hover:bg-red-900/60 transition ml-auto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="p-4 space-y-1">
                    <h3 className="font-semibold text-sm truncate">{movie.title}</h3>
                    <p className="text-xs text-white/50">{movie.year} • {movie.runtime}m</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* Watched Gallery */}
        <section>
          <h2 className="text-sm font-bold tracking-widest uppercase text-white/40 mb-6 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-white/30"></span> Watched
          </h2>
          {displayedWatched.length === 0 ? (
            <div className="h-44 border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center text-white/30">
              <span className="text-2xl mb-1">🎬</span>
              <p className="text-xs">Nothing watched yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {displayedWatched.map((movie) => (
                <motion.div 
                  layout
                  key={movie.id}
                  className="group bg-vaultCharcoal/30 border border-white/5 rounded-2xl overflow-hidden hover:border-white/20 transition duration-300"
                >
                  <div className="relative aspect-[2/3] overflow-hidden">
                    <img src={movie.posterPath} alt={movie.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 p-3">
                      <div className="flex gap-0.5 text-yellow-500">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-current" />
                        ))}
                      </div>
                      <p className="text-[10px] text-white/60 mt-1">Watched on {movie.dateWatched}</p>
                    </div>
                  </div>
                  <div className="p-4 flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-sm truncate">{movie.title}</h3>
                    <button 
                      onClick={() => removeMovie(movie.id, 'watched')}
                      className="text-white/30 hover:text-red-400 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Random Picker Slide-Over Modal */}
      <AnimatePresence>
        {isRandomModalOpen && selectedRandomMovie && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsRandomModalOpen(false)}
              className="absolute inset-0 bg-black/85 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-vaultCharcoal border border-white/10 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl relative z-10 p-5"
            >
              <div className="flex justify-between items-start mb-4">
                <span className="text-[10px] font-bold uppercase tracking-widest text-vaultBurgundy">Tonight's Random Choice</span>
                <button onClick={() => setIsRandomModalOpen(false)} className="text-white/40 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex gap-4">
                <img src={selectedRandomMovie.posterPath} alt={selectedRandomMovie.title} className="w-28 aspect-[2/3] object-cover rounded-xl border border-white/10" />
                <div className="space-y-2">
                  <h3 className="text-lg font-bold">{selectedRandomMovie.title}</h3>
                  <div className="flex items-center gap-2 text-xs text-white/50">
                    <span>{selectedRandomMovie.year}</span>
                    <span>•</span>
                    <span>{selectedRandomMovie.runtime}m</span>
                  </div>
                  <p className="text-xs text-white/70 line-clamp-4 leading-relaxed">{selectedRandomMovie.overview}</p>
                </div>
              </div>
              <button 
                onClick={() => setIsRandomModalOpen(false)}
                className="mt-5 w-full py-2.5 bg-white hover:bg-white/90 text-black text-xs font-bold rounded-xl tracking-wider uppercase transition"
              >
                Let's Watch
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
