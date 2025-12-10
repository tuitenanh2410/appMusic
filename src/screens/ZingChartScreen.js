import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAudio } from '../context/AudioContext';
import { useDeezer } from '../context/DeezerContext';
import { useFavorite } from '../context/FavoriteContext';
import { useDownload } from '../context/DownloadContext';

const DEFAULT_COVER = 'https://e7.pngegg.com/pngimages/829/733/png-clipart-logo-music-musical-note-music-logo-angle-text.png';

export default function ZingChartScreen({ navigation }) {
  const [chartSongs, setChartSongs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { play, currentSong, isPlaying } = useAudio();
  const { getCharts } = useDeezer();
  const { addFavorite, removeFavorite, isFavorite } = useFavorite();
  const { addDownload, removeDownload, isDownloaded } = useDownload();

  useEffect(() => {
    loadChartData();
  }, []);

  const loadChartData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getCharts();
      if (!data || !data.tracks || !Array.isArray(data.tracks)) {
        throw new Error('Không thể tải dữ liệu bài hát');
      }
      
      // Add random stream counts and rank changes for demo
      const tracksWithStats = data.tracks.map(track => ({
        ...track,
        streams: Math.floor(Math.random() * 10000000) + 100000,
        rankChange: Math.floor(Math.random() * 5) - 2
      }));
      
      setChartSongs(tracksWithStats);
    } catch (error) {
      console.error('Error loading chart:', error);
      setError(error.message || 'Không thể tải bảng xếp hạng');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlaySong = (song) => {
    play(song);
  };

  const handleFavorite = (song, event) => {
    event.stopPropagation();
    if (isFavorite(song)) {
      removeFavorite(song.id);
    } else {
      addFavorite(song);
    }
  };

  const handleDownload = (song, event) => {
    event.stopPropagation();
    if (isDownloaded(song)) {
      removeDownload(song.id);
    } else {
      addDownload(song);
    }
  };

  const formatStreams = (number) => {
    if (number >= 1000000) {
      return (number / 1000000).toFixed(1) + 'M';
    } else if (number >= 1000) {
      return (number / 1000).toFixed(1) + 'K';
    }
    return number.toString();
  };

  const getRankChangeColor = (change) => {
    if (change > 0) return '#1DB954';
    if (change < 0) return '#FF4B4B';
    return '#B3B3B3';
  };

  const getRankChangeIcon = (change) => {
    if (change > 0) return 'arrow-up';
    if (change < 0) return 'arrow-down';
    return 'remove';
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadChartData}>
          <Text style={styles.retryText}>Thử lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <LinearGradient colors={['#282828', '#121212']} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>#zingchart</Text>
        <TouchableOpacity onPress={loadChartData}>
          <Ionicons name="refresh" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Top 3 Songs */}
        <View style={styles.topThree}>
          {chartSongs.slice(0, 3).map((song, index) => (
            <TouchableOpacity 
              key={song.id}
              style={styles.topThreeItem}
              onPress={() => handlePlaySong(song)}
            >
              <View style={styles.topThreeImageContainer}>
                <Image 
                  source={{ uri: song.cover || DEFAULT_COVER }}
                  style={styles.topThreeImage}
                />
                <View style={styles.rankBadge}>
                  <Text style={styles.rankNumber}>{index + 1}</Text>
                </View>
              </View>
              <Text style={styles.topThreeTitle} numberOfLines={1}>{song.title}</Text>
              <Text style={styles.topThreeArtist} numberOfLines={1}>{song.artist}</Text>
              <Text style={styles.topThreeStreams}>{formatStreams(song.streams)} streams</Text>
              <View style={styles.topThreeActions}>
                <TouchableOpacity onPress={(e) => handleFavorite(song, e)} style={styles.actionButton}>
                  <Ionicons 
                    name={isFavorite(song) ? 'heart' : 'heart-outline'} 
                    size={24} 
                    color={isFavorite(song) ? '#1DB954' : '#B3B3B3'} 
                  />
                </TouchableOpacity>
                <TouchableOpacity onPress={(e) => handleDownload(song, e)} style={styles.actionButton}>
                  <MaterialCommunityIcons 
                    name={isDownloaded(song) ? 'check-circle' : 'download-circle-outline'} 
                    size={24} 
                    color={isDownloaded(song) ? '#1DB954' : '#B3B3B3'} 
                  />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Remaining Songs */}
        <View style={styles.chartList}>
          {chartSongs.slice(3).map((song, index) => (
            <TouchableOpacity
              key={song.id}
              style={[
                styles.chartItem,
                currentSong?.id === song.id && styles.activeItem
              ]}
              onPress={() => handlePlaySong(song)}
            >
              <View style={styles.rankContainer}>
                <Text style={styles.rankNumber}>{index + 4}</Text>
                <View style={styles.rankChange}>
                  <Ionicons 
                    name={getRankChangeIcon(song.rankChange)} 
                    size={16} 
                    color={getRankChangeColor(song.rankChange)} 
                  />
                  <Text style={[styles.rankChangeText, { color: getRankChangeColor(song.rankChange) }]}>
                    {Math.abs(song.rankChange)}
                  </Text>
                </View>
              </View>
              
              <Image 
                source={{ uri: song.cover || DEFAULT_COVER }}
                style={styles.songCover}
              />
              
              <View style={styles.songInfo}>
                <Text style={styles.songTitle} numberOfLines={1}>{song.title}</Text>
                <Text style={styles.artistName} numberOfLines={1}>{song.artist}</Text>
                <Text style={styles.streams}>{formatStreams(song.streams)} streams</Text>
              </View>
              
              <View style={styles.songActions}>
                <TouchableOpacity onPress={(e) => handleFavorite(song, e)} style={styles.actionButton}>
                  <Ionicons 
                    name={isFavorite(song) ? 'heart' : 'heart-outline'} 
                    size={24} 
                    color={isFavorite(song) ? '#1DB954' : '#B3B3B3'} 
                  />
                </TouchableOpacity>
                <TouchableOpacity onPress={(e) => handleDownload(song, e)} style={styles.actionButton}>
                  <MaterialCommunityIcons 
                    name={isDownloaded(song) ? 'check-circle' : 'download-circle-outline'} 
                    size={24} 
                    color={isDownloaded(song) ? '#1DB954' : '#B3B3B3'} 
                  />
                </TouchableOpacity>
                {currentSong?.id === song.id && (
                  <Ionicons 
                    name={isPlaying ? "pause-circle" : "play-circle"} 
                    size={24} 
                    color="#1DB954" 
                    style={styles.playIcon}
                  />
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#121212',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#121212',
    padding: 20,
  },
  errorText: {
    color: '#FF5A7E',
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#1DB954',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
  },
  topThree: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
  },
  topThreeItem: {
    alignItems: 'center',
    width: '30%',
  },
  topThreeImageContainer: {
    position: 'relative',
    marginBottom: 10,
  },
  topThreeImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  rankBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#1DB954',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankNumber: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  topThreeTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 4,
  },
  topThreeArtist: {
    fontSize: 12,
    color: '#B3B3B3',
    textAlign: 'center',
    marginBottom: 4,
  },
  topThreeStreams: {
    fontSize: 12,
    color: '#1DB954',
    marginBottom: 8,
  },
  topThreeActions: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  chartList: {
    paddingHorizontal: 20,
  },
  chartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#282828',
    borderRadius: 8,
    marginBottom: 10,
  },
  activeItem: {
    backgroundColor: '#383838',
  },
  rankContainer: {
    width: 40,
    alignItems: 'center',
  },
  rankChange: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rankChangeText: {
    fontSize: 12,
    marginLeft: 2,
  },
  songCover: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 15,
  },
  songInfo: {
    flex: 1,
  },
  songTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  artistName: {
    fontSize: 14,
    color: '#B3B3B3',
    marginBottom: 2,
  },
  streams: {
    fontSize: 12,
    color: '#1DB954',
  },
  songActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 8,
  },
  playIcon: {
    marginLeft: 8,
  },
}); 