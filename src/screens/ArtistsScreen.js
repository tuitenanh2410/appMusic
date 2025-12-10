import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl, Image } from 'react-native';
import { useDeezer } from '../context/DeezerContext';

const DEFAULT_ARTIST_IMAGE = 'https://i.imgur.com/8csqtkR.png';

export default function ArtistsScreen({ navigation }) {
  const [artists, setArtists] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  
  const { getCharts, searchArtists } = useDeezer();

  const loadArtists = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const chartData = await getCharts();
      
      if (!chartData || !chartData.tracks || !Array.isArray(chartData.tracks)) {
        throw new Error('Không thể tải dữ liệu bài hát');
      }

      // Get unique artist names
      const uniqueArtistNames = [...new Set(chartData.tracks.map(track => track.artist))];
      
      // Search for each artist to get their full details
      const artistPromises = uniqueArtistNames.map(name => searchArtists(name).then(results => results[0]));
      const artistsData = await Promise.all(artistPromises);
      
      // Filter out any null results and format the data
      const validArtists = artistsData.filter(artist => artist).map(artist => ({
        id: artist.id,
        name: artist.name,
        picture: artist.picture_medium || artist.picture || DEFAULT_ARTIST_IMAGE,
        stats: artist.nb_fan ? `${new Intl.NumberFormat('vi-VN').format(artist.nb_fan)} người theo dõi` : 'Nghệ sĩ nổi bật'
      }));

      setArtists(validArtists);
    } catch (error) {
      console.error('Error loading artists:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadArtists();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadArtists();
    setRefreshing(false);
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
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={loadArtists}
        >
          <Text style={styles.retryButtonText}>Thử lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Nghệ Sĩ Nổi Bật</Text>
      </View>

      {artists && artists.length > 0 ? 
        artists.map((artist) => (
          <TouchableOpacity 
            key={artist.id}
            style={styles.artistCard}
            onPress={() => navigation.navigate('ArtistDetail', { artistId: artist.id })}
          >
            <Image 
              source={{ uri: artist.picture || DEFAULT_ARTIST_IMAGE }}
              style={styles.artistImage}
            />
            <View style={styles.artistInfo}>
              <Text style={styles.artistName}>{artist.name}</Text>
              <Text style={styles.artistStats}>{artist.stats}</Text>
            </View>
          </TouchableOpacity>
        )) : 
        <Text style={styles.noDataText}>Không có dữ liệu nghệ sĩ</Text>
      }
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 48,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  artistCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#282828',
  },
  artistImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  artistInfo: {
    flex: 1,
  },
  artistName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  artistStats: {
    fontSize: 14,
    color: '#B3B3B3',
  },
  noDataText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    width: '100%',
    marginTop: 20,
  }
}); 