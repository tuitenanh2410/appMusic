import React, { createContext, useContext, useState, useCallback } from 'react';

const DEEZER_API_BASE = 'https://api.deezer.com'; // API base URL

const DeezerContext = createContext();

const MOCK_TRACKS = [
  {
    id: 1,
    title: "Shape of You",
    artist: { name: "Ed Sheeran" },
    album: {
      title: "÷ (Divide)",
      cover_medium: "https://e-cdns-images.dzcdn.net/images/cover/000000000000000000000000000000000000000/500x500-000000-80-0-0.jpg"
    },
    duration: 235,
    preview: "https://cdns-preview-1.dzcdn.net/stream/000000000000000000000000000000000000000"
  },
  {
    id: 2,
    title: "Blinding Lights",
    artist: { name: "The Weeknd" },
    album: {
      title: "After Hours",
      cover_medium: "https://e-cdns-images.dzcdn.net/images/cover/000000000000000000000000000000000000000/500x500-000000-80-0-0.jpg"
    },
    duration: 201,
    preview: "https://cdns-preview-2.dzcdn.net/stream/000000000000000000000000000000000000000"
  },
  {
    id: 3,
    title: "Dance Monkey",
    artist: { name: "Tones and I" },
    album: {
      title: "The Kids Are Coming",
      cover_medium: "https://e-cdns-images.dzcdn.net/images/cover/000000000000000000000000000000000000000/500x500-000000-80-0-0.jpg"
    },
    duration: 209,
    preview: "https://cdns-preview-3.dzcdn.net/stream/000000000000000000000000000000000000000"
  }
];

export function DeezerProvider({ children }) { 
  const [isLoading, setIsLoading] = useState(false); // Trạng thái loading
  const [error, setError] = useState(null); // Lỗi

  // Search for artists
  const searchArtists = useCallback(async (query) => {
    if (!query) return [];
    
    try {
      const response = await fetch(`${DEEZER_API_BASE}/search/artist?q=${encodeURIComponent(query)}`);
      
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error.message);
      }

      return data.data || [];
    } catch (error) {
      console.error('Error searching artists:', error);
      return [];
    }
  }, []);

  // Get artist details
  const getArtist = useCallback(async (artistId) => {
    if (!artistId) return null;
    
    try {
      const [artistResponse, topTracksResponse] = await Promise.all([
        fetch(`${DEEZER_API_BASE}/artist/${artistId}`),
        fetch(`${DEEZER_API_BASE}/artist/${artistId}/top?limit=50`),
      ]);

      if (!artistResponse.ok || !topTracksResponse.ok) {
        throw new Error('Network response was not ok');
      }

      const [artistData, topTracksData] = await Promise.all([
        artistResponse.json(),
        topTracksResponse.json(),
      ]);

      if (artistData.error || topTracksData.error) {
        throw new Error('Không thể lấy thông tin nghệ sĩ');
      }

      return {
        id: artistData.id,
        
        name: artistData.name,
        picture: artistData.picture_medium,
        nbFans: artistData.nb_fan,
        topTracks: (topTracksData.data || []).map(track => ({
          id: track.id,
          title: track.title,
          duration: track.duration,
          preview: track.preview,
          url: track.preview,
          cover: track.album?.cover_medium,
        })),
      };
    } catch (error) {
      console.error('Error fetching artist:', error);
      throw error;
    }
  }, []);

  // Search for tracks
  const searchTracks = useCallback(async (query) => {
    if (!query) return [];
    
    try {
      const response = await fetch(`${DEEZER_API_BASE}/search/track?q=${encodeURIComponent(query)}`);
      
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error.message);
      }

      return (data.data || []).map(track => ({
        id: track.id,
        title: track.title,
        artist: track.artist?.name || 'Unknown Artist',
        album: track.album?.title || 'Unknown Album',
        cover: track.album?.cover_medium || 'https://e7.pngegg.com/pngimages/829/733/png-clipart-logo-music-musical-note-music-logo-angle-text.png',
        duration: track.duration,
        preview: track.preview,
        url: track.preview,
      }));
    } catch (error) {
      console.error('Error searching tracks:', error);
      return [];
    }
  }, []);

  // Lấy thông tin album
  const getAlbum = useCallback(async (albumId) => {
    if (!albumId) return null;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${DEEZER_API_BASE}/album/${albumId}`); // Lấy thông tin album
     
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error.message);
      }

      return {
        id: data.id,
        title: data.title,
        artist: data.artist.name,
        cover: data.cover_medium,
        tracks: data.tracks.data.map(track => ({
          id: track.id,
          title: track.title,
          artist: track.artist.name,
          duration: track.duration,
          preview: track.preview,
          url: track.preview,
        })),
      };
    } catch (error) {
      setError(error.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get charts
  const getCharts = useCallback(async () => {
    try {
      const response = await fetch(`${DEEZER_API_BASE}/chart/0/tracks?limit=50`);

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error.message);
      }

      if (!data || !Array.isArray(data.data)) {
        throw new Error('Invalid data format from API');
      }

      return {
        tracks: data.data.map(track => ({
          id: track.id,
          title: track.title,
          artist: track.artist?.name || 'Unknown Artist',
          album: track.album?.title || 'Unknown Album',
          cover: track.album?.cover_medium || 'https://e7.pngegg.com/pngimages/829/733/png-clipart-logo-music-musical-note-music-logo-angle-text.png',
          duration: track.duration,
          preview: track.preview,
          url: track.preview,
        })),
      };
    } catch (error) {
      console.error('Error fetching charts:', error);
      throw error;
    }
  }, []);

  return (
    <DeezerContext.Provider
      value={{
        isLoading,
        error,
        searchTracks,
        searchArtists,
        getArtist,
        getAlbum,
        getCharts,
      }}
    >
      {children}
    </DeezerContext.Provider>
  );
}

export function useDeezer() {
  const context = useContext(DeezerContext);
  if (!context) {
    throw new Error('useDeezer must be used within a DeezerProvider');
  }
  return context;
} 