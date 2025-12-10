import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FavoriteArtistContext = createContext();
const STORAGE_KEY = '@favorite_artists';

export function FavoriteArtistProvider({ children }) {
  const [favoriteArtists, setFavoriteArtists] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load favorite artists from storage on mount
  useEffect(() => {
    loadFavoriteArtists();
  }, []);

  const loadFavoriteArtists = async () => {
    try {
      const storedArtists = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedArtists) {
        setFavoriteArtists(JSON.parse(storedArtists));
      }
    } catch (error) {
      console.error('Error loading favorite artists:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveFavoriteArtists = async (artists) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(artists));
    } catch (error) {
      console.error('Error saving favorite artists:', error);
    }
  };

  const toggleFavoriteArtist = (artist) => {
    setFavoriteArtists(prev => {
      const isExisting = prev.some(a => a.id === artist.id);
      let newFavorites;
      
      if (isExisting) {
        newFavorites = prev.filter(a => a.id !== artist.id);
      } else {
        newFavorites = [...prev, {
          id: artist.id,
          name: artist.name,
          picture: artist.picture,
          nbFans: artist.nbFans
        }];
      }

      saveFavoriteArtists(newFavorites);
      return newFavorites;
    });
  };

  const isFavoriteArtist = (artistId) => {
    return favoriteArtists.some(artist => artist.id === artistId);
  };

  const removeFavoriteArtist = (artistId) => {
    setFavoriteArtists(prev => {
      const newFavorites = prev.filter(artist => artist.id !== artistId);
      saveFavoriteArtists(newFavorites);
      return newFavorites;
    });
  };

  return (
    <FavoriteArtistContext.Provider 
      value={{
        favoriteArtists,
        toggleFavoriteArtist,
        isFavoriteArtist,
        removeFavoriteArtist,
        isLoading
      }}
    >
      {children}
    </FavoriteArtistContext.Provider>
  );
}

export function useFavoriteArtist() {
  const context = useContext(FavoriteArtistContext);
  if (!context) {
    throw new Error('useFavoriteArtist must be used within a FavoriteArtistProvider');
  }
  return context;
} 