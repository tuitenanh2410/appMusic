import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFavorite } from '../context/FavoriteContext';
import { useDownload } from '../context/DownloadContext';
import { useNavigation } from '@react-navigation/native';
import { useStorage } from '../context/StorageContext';
import { useAudio } from '../context/AudioContext';
import { useFavoriteArtist } from '../context/FavoriteArtistContext';

const { width } = Dimensions.get('window');
const COLUMN_WIDTH = (width - 48) / 2;

export default function LibraryScreen() {
  const navigation = useNavigation();
  const { playlists, savePlaylists } = useStorage();
  const [localPlaylists, setLocalPlaylists] = useState([]);
  const { favorites } = useFavorite();
  const { downloads } = useDownload();
  const { play, recentTracks } = useAudio();
  const { favoriteArtists } = useFavoriteArtist();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setLocalPlaylists(playlists);
  }, [playlists]);

  const handleCreatePlaylist = () => {
    navigation.navigate('CreatePlaylist', {
      onCreate: (newPlaylist) => {
        const updatedPlaylists = [...localPlaylists, newPlaylist];
        setLocalPlaylists(updatedPlaylists);
        savePlaylists(updatedPlaylists);
      }
    });
  };

  const handlePlaySong = (song) => {
    play(song);
  };

  const filteredPlaylists = localPlaylists.filter(playlist =>
    playlist.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderQuickLinks = () => (
    <View style={styles.quickLinks}>
      <TouchableOpacity
        style={styles.quickLink}
        onPress={() => navigation.navigate('FavoriteScreen')}
      >
        <LinearGradient
          colors={['#450af5', '#c4efd9']}
          style={styles.quickLinkGradient}
        >
          <Ionicons name="heart" size={24} color="#FFFFFF" />
          <Text style={styles.quickLinkTitle}>Bài hát đã thích</Text>
          <Text style={styles.quickLinkCount}>{favorites.length} bài hát</Text>
        </LinearGradient>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.quickLink}
        onPress={() => navigation.navigate('DownloadScreen')}
      >
        <LinearGradient
          colors={['#ff6b6b', '#ffd93d']}
          style={styles.quickLinkGradient}
        >
          <Ionicons name="download" size={24} color="#FFFFFF" />
          <Text style={styles.quickLinkTitle}>Đã tải xuống</Text>
          <Text style={styles.quickLinkCount}>{downloads.length} bài hát</Text>
        </LinearGradient>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.quickLink}
        onPress={() => navigation.navigate('FavoriteArtists')}
      >
        <LinearGradient
          colors={['#3d67ff', '#8796ff']}
          style={styles.quickLinkGradient}
        >
          <Ionicons name="people" size={24} color="#FFFFFF" />
          <Text style={styles.quickLinkTitle}>Nghệ sĩ đã theo dõi</Text>
          <Text style={styles.quickLinkCount}>{favoriteArtists.length} nghệ sĩ</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  const renderRecentlyPlayed = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Gần đây</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {recentTracks.map((track, index) => (
          <TouchableOpacity
            key={track.id}
            style={styles.recentItem}
            onPress={() => handlePlaySong(track)}
          >
            <Image source={{ uri: track.cover }} style={styles.recentCover} />
            <Text style={styles.recentTitle} numberOfLines={1}>
              {track.title}
            </Text>
            <Text style={styles.recentArtist} numberOfLines={1}>
              {track.artist}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderPlaylists = () => (
    <View style={styles.playlistsGrid}>
      <TouchableOpacity
        style={styles.createPlaylistButton}
        onPress={handleCreatePlaylist}
      >
        <View style={styles.createPlaylistIcon}>
          <Ionicons name="add" size={40} color="#1DB954" />
        </View>
        <Text style={styles.createPlaylistText}>Tạo playlist mới</Text>
      </TouchableOpacity>

      {filteredPlaylists.map((playlist) => (
        <TouchableOpacity
          key={playlist.id}
          style={styles.playlistItem}
          onPress={() => navigation.navigate('PlaylistDetail', { playlist })}
        >
          <Image source={{ uri: playlist.cover }} style={styles.playlistCover} />
          <Text style={styles.playlistTitle} numberOfLines={1}>
            {playlist.title}
          </Text>
          <Text style={styles.playlistInfo} numberOfLines={1}>
            Playlist • {playlist.songs.length} bài hát
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Image
            source={{ uri: 'https://ui-avatars.com/api/?name=User&background=random' }}
            style={styles.avatar}
          />
          <Text style={styles.headerTitle}>Thư viện</Text>
        </View>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#B3B3B3" />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm trong thư viện"
            placeholderTextColor="#B3B3B3"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {renderQuickLinks()}
      {recentTracks.length > 0 && renderRecentlyPlayed()}
      {renderPlaylists()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    padding: 16,
    paddingTop: 48,
    backgroundColor: '#121212',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#282828',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    marginLeft: 8,
    fontSize: 16,
  },
  quickLinks: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  quickLink: {
    flex: 1,
    height: 80,
    borderRadius: 8,
    overflow: 'hidden',
  },
  quickLinkGradient: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  quickLinkTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  quickLinkCount: {
    color: '#FFFFFF',
    fontSize: 12,
    opacity: 0.8,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  recentItem: {
    width: 140,
    marginRight: 16,
  },
  recentCover: {
    width: 140,
    height: 140,
    borderRadius: 4,
    marginBottom: 8,
  },
  recentTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  recentArtist: {
    color: '#B3B3B3',
    fontSize: 12,
  },
  playlistsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 16,
  },
  createPlaylistButton: {
    width: COLUMN_WIDTH,
    aspectRatio: 1,
    backgroundColor: '#282828',
    borderRadius: 8,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  createPlaylistIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#121212',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  createPlaylistText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  playlistItem: {
    width: COLUMN_WIDTH,
  },
  playlistCover: {
    width: COLUMN_WIDTH,
    height: COLUMN_WIDTH,
    borderRadius: 8,
    marginBottom: 8,
  },
  playlistTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  playlistInfo: {
    color: '#B3B3B3',
    fontSize: 12,
  },
}); 