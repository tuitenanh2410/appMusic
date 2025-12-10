import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useDeezer } from '../context/DeezerContext';
import { useAudio } from '../context/AudioContext';
import { useFavoriteArtist } from '../context/FavoriteArtistContext';

const DEFAULT_ARTIST_IMAGE = 'https://i.imgur.com/8csqtkR.png';

export default function ArtistDetailScreen({ route, navigation }) {
  const { artistId } = route.params;
  const { getArtist } = useDeezer();
  const { play, currentSong, isPlaying } = useAudio();
  const { toggleFavoriteArtist, isFavoriteArtist } = useFavoriteArtist();
  
  const [artist, setArtist] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadArtistData();
  }, [artistId]);

  const loadArtistData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const artistData = await getArtist(artistId);
      if (!artistData) {
        throw new Error('Không thể tải thông tin nghệ sĩ');
      }
      setArtist(artistData);
    } catch (error) {
      console.error('Error loading artist:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFavoritePress = () => {
    if (artist) {
      toggleFavoriteArtist(artist);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  if (error || !artist) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error || 'Không thể tải thông tin nghệ sĩ'}</Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={loadArtistData}
        >
          <Text style={styles.retryButtonText}>Thử lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <LinearGradient
        colors={['#282828', '#121212']}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          
          <View style={styles.artistImageContainer}>
            <Image 
              source={{ uri: artist.picture || DEFAULT_ARTIST_IMAGE }}
              style={styles.artistImage}
            />
          </View>
          
          <View style={styles.artistInfo}>
            <Text style={styles.artistName}>{artist.name}</Text>
            <Text style={styles.artistStats}>
              {artist.nbFans ? `${artist.nbFans.toLocaleString()} người theo dõi` : ''}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={handleFavoritePress}
          >
            <Ionicons 
              name={isFavoriteArtist(artist.id) ? "heart" : "heart-outline"} 
              size={28} 
              color={isFavoriteArtist(artist.id) ? "#1DB954" : "#FFFFFF"} 
            />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Popular Songs */}
      {artist.topTracks && artist.topTracks.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bài Hát Nổi Bật</Text>
          {artist.topTracks.map((track, index) => (
            <TouchableOpacity
              key={track.id}
              style={[
                styles.songItem,
                currentSong?.id === track.id && styles.activeSongItem
              ]}
              onPress={() => play(track)}
            >
              <Text style={styles.songNumber}>{index + 1}</Text>
              <Image 
                source={{ uri: track.cover || DEFAULT_ARTIST_IMAGE }}
                style={styles.songCover}
              />
              <View style={styles.songInfo}>
                <Text style={styles.songTitle}>{track.title}</Text>
                <Text style={styles.songArtist}>{artist.name}</Text>
              </View>
              {currentSong?.id === track.id && (
                <Ionicons 
                  name={isPlaying ? "pause-circle" : "play-circle"} 
                  size={24} 
                  color="#1DB954" 
                  style={styles.playIcon}
                />
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  headerGradient: {
    paddingTop: 40,
    paddingBottom: 30,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#121212',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#121212',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#1DB954',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  header: {
    padding: 16,
  },
  backButton: {
    marginBottom: 20,
  },
  artistImageContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  artistImage: {
    width: 180,
    height: 180,
    borderRadius: 90,
  },
  artistInfo: {
    alignItems: 'center',
    marginBottom: 20,
  },
  artistName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  artistStats: {
    fontSize: 14,
    color: '#B3B3B3',
    textAlign: 'center',
  },
  favoriteButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    padding: 8,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  songItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#282828',
    borderRadius: 8,
  },
  activeSongItem: {
    backgroundColor: '#383838',
  },
  songNumber: {
    width: 30,
    fontSize: 16,
    color: '#B3B3B3',
    textAlign: 'center',
  },
  songCover: {
    width: 50,
    height: 50,
    borderRadius: 4,
    marginRight: 12,
  },
  songInfo: {
    flex: 1,
  },
  songTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  songArtist: {
    fontSize: 14,
    color: '#B3B3B3',
  },
  playIcon: {
    marginLeft: 12,
  },
}); 