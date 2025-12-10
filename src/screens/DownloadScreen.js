import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, TextInput } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useDownload } from '../context/DownloadContext';
import { LinearGradient } from 'expo-linear-gradient';

export default function DownloadScreen({ navigation }) {
  const { downloads, removeDownload } = useDownload();
  const [search, setSearch] = useState('');
  const filteredDownloads = downloads.filter(item =>
    item.title.toLowerCase().includes(search.toLowerCase()) ||
    item.artist.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <LinearGradient colors={['#121212', '#121212']} style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.header}>Bài hát đã tải</Text>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#B3B3B3" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm bài hát hoặc nghệ sĩ..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor="#B3B3B3"
          />
        </View>
      </View>

      <ScrollView style={styles.scrollView}>
        {filteredDownloads.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="download-circle" size={64} color="#1DB954" />
            <Text style={styles.emptyText}>Chưa có bài hát nào được tải xuống</Text>
            <Text style={styles.emptySubText}>Nhấn vào biểu tượng tải xuống để lưu bài hát và nghe offline</Text>
          </View>
        ) : (
          <View style={styles.songsContainer}>
            {filteredDownloads.map((item, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.songItem}
                onPress={() => navigation.navigate('Player', { song: item })}
              >
                <Image source={{ uri: item.cover }} style={styles.cover} />
                <View style={styles.songInfo}>
                  <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                  <Text style={styles.artist} numberOfLines={1}>{item.artist}</Text>
                </View>
                <TouchableOpacity 
                  style={styles.downloadButton}
                  onPress={() => removeDownload(item.id)}
                >
                  <MaterialCommunityIcons name="check-circle" size={24} color="#1DB954" />
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    padding: 16,
    paddingTop: 60,
    backgroundColor: '#121212',
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#282828',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    paddingVertical: 12,
  },
  scrollView: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingTop: 100,
  },
  emptyText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubText: {
    color: '#B3B3B3',
    fontSize: 15,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  songsContainer: {
    padding: 16,
  },
  songItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    marginBottom: 8,
  },
  cover: {
    width: 50,
    height: 50,
    borderRadius: 4,
    marginRight: 12,
  },
  songInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  artist: {
    color: '#B3B3B3',
    fontSize: 14,
  },
  downloadButton: {
    padding: 8,
  },
}); 