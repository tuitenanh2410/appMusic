import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDeezer } from '../context/DeezerContext';
import { useStorage } from '../context/StorageContext';

export default function CreatePlaylistScreen({ navigation, route }) {
  const { searchTracks } = useDeezer();
  const { savePlaylists } = useStorage();
  
  const [playlistName, setPlaylistName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedSongs, setSelectedSongs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    try {
      setIsLoading(true);
      setError(null);
      const results = await searchTracks(searchQuery);
      setSearchResults(results);
    } catch (error) {
      console.error('Lỗi tìm kiếm:', error);
      setError('Không thể tìm kiếm bài hát. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSongSelection = (song) => {
    setSelectedSongs(prev => {
      const exists = prev.some(s => s.id === song.id);
      if (exists) {
        return prev.filter(s => s.id !== song.id);
      } else {
        return [...prev, song];
      }
    });
  };

  const createPlaylist = () => {
    if (!playlistName.trim()) {
      setError('Vui lòng nhập tên playlist');
      return;
    }

    if (selectedSongs.length === 0) {
      setError('Vui lòng chọn ít nhất một bài hát');
      return;
    }

    const newPlaylist = {
      id: Date.now().toString(),
      title: playlistName.trim(),
      author: 'Bạn',
      cover: selectedSongs[0]?.cover || 'https://e-cdns-images.dzcdn.net/images/cover/0/500x500-000000-80-0-0.jpg',
      songs: selectedSongs,
      createdAt: new Date().toISOString(),
    };

    route.params?.onCreate?.(newPlaylist);
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tạo Playlist Mới</Text>
      </View>

      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Tên playlist"
          placeholderTextColor="#B3B3B3"
          value={playlistName}
          onChangeText={setPlaylistName}
        />

        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm bài hát..."
            placeholderTextColor="#B3B3B3"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity onPress={handleSearch} style={styles.searchButton}>
            <Ionicons name="search" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}

        {isLoading ? (
          <ActivityIndicator size="large" color="#1DB954" style={styles.loader} />
        ) : (
          <ScrollView style={styles.resultsList}>
            {searchResults.map(song => (
              <TouchableOpacity
                key={song.id}
                style={[
                  styles.songItem,
                  selectedSongs.some(s => s.id === song.id) && styles.selectedSong
                ]}
                onPress={() => toggleSongSelection(song)}
              >
                <Image source={{ uri: song.cover }} style={styles.songCover} />
                <View style={styles.songInfo}>
                  <Text style={styles.songTitle}>{song.title}</Text>
                  <Text style={styles.songArtist}>{song.artist}</Text>
                </View>
                <Ionicons
                  name={selectedSongs.some(s => s.id === song.id) ? "checkmark-circle" : "add-circle-outline"}
                  size={24}
                  color={selectedSongs.some(s => s.id === song.id) ? "#1DB954" : "#FFFFFF"}
                />
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        <View style={styles.footer}>
          <Text style={styles.selectedCount}>
            Đã chọn: {selectedSongs.length} bài hát
          </Text>
          <TouchableOpacity
            style={[
              styles.createButton,
              (!playlistName.trim() || selectedSongs.length === 0) && styles.createButtonDisabled
            ]}
            onPress={createPlaylist}
            disabled={!playlistName.trim() || selectedSongs.length === 0}
          >
            <Text style={styles.createButtonText}>Tạo Playlist</Text>
          </TouchableOpacity>
        </View>
      </View>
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
    alignItems: 'center',
    padding: 16,
    paddingTop: 48,
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  form: {
    flex: 1,
    padding: 16,
  },
  input: {
    backgroundColor: '#282828',
    borderRadius: 8,
    padding: 12,
    color: '#FFFFFF',
    fontSize: 16,
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#282828',
    borderRadius: 8,
    padding: 12,
    color: '#FFFFFF',
    fontSize: 16,
    marginRight: 8,
  },
  searchButton: {
    backgroundColor: '#282828',
    borderRadius: 8,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: '#ff4444',
    marginBottom: 16,
  },
  loader: {
    marginTop: 32,
  },
  resultsList: {
    flex: 1,
  },
  songItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#282828',
  },
  selectedSong: {
    backgroundColor: '#1e1e1e',
    borderColor: '#1DB954',
    borderWidth: 1,
  },
  songCover: {
    width: 48,
    height: 48,
    borderRadius: 4,
    marginRight: 12,
  },
  songInfo: {
    flex: 1,
  },
  songTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    marginBottom: 4,
  },
  songArtist: {
    color: '#B3B3B3',
    fontSize: 14,
  },
  footer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#282828',
  },
  selectedCount: {
    color: '#B3B3B3',
    marginBottom: 16,
    textAlign: 'center',
  },
  createButton: {
    backgroundColor: '#1DB954',
    borderRadius: 24,
    padding: 16,
    alignItems: 'center',
  },
  createButtonDisabled: {
    backgroundColor: '#282828',
  },
  createButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: 'bold',
  },
}); 