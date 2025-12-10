import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Image, 
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Modal
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFavorite } from '../context/FavoriteContext';
import { useDownload } from '../context/DownloadContext';
import { useAudio } from '../context/AudioContext';
import { useDeezer } from '../context/DeezerContext';

export default function DiscoverScreen({ navigation }) {
  const [suggestedSongs, setSuggestedSongs] = useState([]);
  const [hotSongs, setHotSongs] = useState([]);
  const [recommendedSongs, setRecommendedSongs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchVisible, setSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  
  const { addFavorite, removeFavorite, isFavorite } = useFavorite();
  const { addDownload, removeDownload, isDownloaded } = useDownload();
  const { play, currentSong, isPlaying } = useAudio();
  const { searchTracks, getCharts } = useDeezer();

  const loadData = async () => {
    try {
      setIsLoading(true);
      // Lấy chart từ Deezer API
      const chartData = await getCharts();
      
      // Lấy các bài hát từ chart
      setHotSongs(chartData.tracks.slice(0, 10)); // 10 bài hot nhất
      
      // Tìm kiếm các thể loại khác nhau cho suggested và recommended
      const [popSongs, rockSongs] = await Promise.all([
        searchTracks('genre:"pop"'),
        searchTracks('genre:"rock"')
      ]);
      
      setSuggestedSongs(popSongs.slice(0, 10));
      setRecommendedSongs(rockSongs.slice(0, 10));
      
    } catch (error) {
      console.error('Error loading songs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleSearch = async (text) => {
    setSearchQuery(text);
    // setSearchQuery là hàm set tìm kiếm
    // nếu input rỗng thì setSearchResults rỗng
    if (text.trim() === '') {
      setSearchResults([]);
      return;
    }

    try {
      //gọi api tìm kiếm từ deezerContext
      const results = await searchTracks(text); 
      setSearchResults(results);
    } catch (error) {
      console.error('Error searching:', error);
      setSearchResults([]);
    }
  };

  const handlePlaySong = (song) => {
    play(song);
  };

  const handleFavorite = (song) => {
    if (isFavorite(song)) {
      removeFavorite(song.id);
    } else {
      addFavorite(song);
    }
  };

  const handleDownload = (song) => {
    if (isDownloaded(song)) {
      removeDownload(song.id);
    } else {
      addDownload(song);
    }
  };

  const renderTrackList = (title, tracks) => {
    if (!tracks || tracks.length === 0) return null;
    
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {tracks.map((track) => (
            <TouchableOpacity
              key={track.id}
              style={styles.trackCard}
              onPress={() => handlePlaySong(track)}
            >
              <Image 
                source={{ uri: track.cover }} 
                style={styles.trackCover}
              />
              <View style={styles.trackInfo}>
                <Text style={styles.trackTitle} numberOfLines={1}>
                  {track.title}
                </Text>
                <Text style={styles.trackArtist} numberOfLines={1}>
                  {track.artist}
                </Text>
              </View>
              <View style={styles.trackActions}>
                <TouchableOpacity onPress={() => handleFavorite(track)}>
                  <Ionicons
                    name={isFavorite(track) ? 'heart' : 'heart-outline'}
                    size={24}
                    color={isFavorite(track) ? '#1DB954' : '#B3B3B3'}
                  />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDownload(track)}>
                  <MaterialCommunityIcons
                    name={isDownloaded(track) ? 'check-circle' : 'download-circle-outline'}
                    size={24}
                    color={isDownloaded(track) ? '#1DB954' : '#B3B3B3'}
                  />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with Search */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Khám phá</Text>
        <TouchableOpacity onPress={() => setSearchVisible(true)}>
          <Ionicons name="search" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Search Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={searchVisible}
        onRequestClose={() => setSearchVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.searchHeader}>
            <TouchableOpacity onPress={() => {
              setSearchVisible(false);
              setSearchQuery('');
              setSearchResults([]);
            }}>
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm bài hát hoặc nghệ sĩ..."
              placeholderTextColor="#B3B3B3"
              value={searchQuery}
              onChangeText={handleSearch}
              autoFocus={true}
            />
            {searchQuery ? (
              <TouchableOpacity onPress={() => handleSearch('')}>
                <Ionicons name="close-circle" size={24} color="#B3B3B3" />
              </TouchableOpacity>
            ) : null}
          </View>

          <ScrollView style={styles.searchResults}>
            {searchResults.map((song) => (
              <TouchableOpacity
                key={song.id}
                style={styles.searchResultItem}
                onPress={() => {
                  handlePlaySong(song);
                  setSearchVisible(false);
                  setSearchQuery('');
                  setSearchResults([]);
                }}
              >
                <Image source={{ uri: song.cover }} style={styles.searchResultCover} />
                <View style={styles.searchResultInfo}>
                  <Text style={styles.searchResultTitle} numberOfLines={1}>{song.title}</Text>
                  <Text style={styles.searchResultArtist} numberOfLines={1}>{song.artist}</Text>
                </View>
                <View style={styles.searchResultActions}>
                  <TouchableOpacity onPress={() => handleFavorite(song)} style={styles.actionButton}>
                    <Ionicons 
                      name={isFavorite(song) ? 'heart' : 'heart-outline'} 
                      size={24} 
                      color={isFavorite(song) ? '#1DB954' : '#B3B3B3'} 
                    />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDownload(song)} style={styles.actionButton}>
                    <MaterialCommunityIcons 
                      name={isDownloaded(song) ? 'check-circle' : 'download-circle-outline'} 
                      size={24} 
                      color={isDownloaded(song) ? '#1DB954' : '#B3B3B3'} 
                    />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
            {searchQuery && searchResults.length === 0 && (
              <View style={styles.noResults}>
                <Text style={styles.noResultsText}>Không tìm thấy kết quả</Text>
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>

      {/* Main Content */}
      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {renderTrackList('Thịnh hành', hotSongs)}
        {renderTrackList('Gợi ý cho bạn', suggestedSongs)}
        {renderTrackList('Có thể bạn thích', recommendedSongs)}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: '#121212',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#121212',
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 16,
    marginBottom: 16,
  },
  trackCard: {
    width: 160,
    marginLeft: 16,
    marginBottom: 8,
  },
  trackCover: {
    width: 160,
    height: 160,
    borderRadius: 8,
    backgroundColor: '#282828',
  },
  trackInfo: {
    marginTop: 8,
  },
  trackTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  trackArtist: {
    fontSize: 12,
    color: '#B3B3B3',
  },
  trackActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingHorizontal: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#121212',
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: 60,
    backgroundColor: '#121212',
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    marginLeft: 16,
    marginRight: 8,
  },
  searchResults: {
    flex: 1,
    padding: 16,
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  searchResultCover: {
    width: 50,
    height: 50,
    borderRadius: 4,
  },
  searchResultInfo: {
    flex: 1,
    marginLeft: 12,
  },
  searchResultTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  searchResultArtist: {
    color: '#B3B3B3',
    fontSize: 14,
    marginTop: 4,
  },
  searchResultActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    marginLeft: 16,
  },
  noResults: {
    alignItems: 'center',
    marginTop: 32,
  },
  noResultsText: {
    color: '#B3B3B3',
    fontSize: 16,
  },
}); 