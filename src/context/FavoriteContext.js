import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FavoriteContext = createContext();

export function FavoriteProvider({ children }) {
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    loadFavorites();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  const loadFavorites = async () => {
    try {
      const data = await AsyncStorage.getItem('favorites'); // Lấy dữ liệu từ phần mềm
      if (data) setFavorites(JSON.parse(data)); // Chuyển đổi chuỗi JSON thành đối tượng JavaScript
    } catch (e) {
      console.error('Error loading favorites', e);
    }
  };

  const addFavorite = (song) => {
    const id = song.id || `${song.title}-${song.artist}`;
    setFavorites((prev) => {
      if (prev.some(item => item.id === id)) return prev;
      return [...prev, { ...song, id }];
    });
  };

  const removeFavorite = (id) => {
    setFavorites((prev) => prev.filter((item) => item.id !== id));
  };

  const isFavorite = (song) => {
    return favorites.some(item => item.title === song.title);
  };

  return (
    <FavoriteContext.Provider value={{ favorites, addFavorite, removeFavorite, isFavorite }}>
      {children}
    </FavoriteContext.Provider>
  );
}

export function useFavorite() {
  return useContext(FavoriteContext);
} 