import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFavoriteArtist } from '../context/FavoriteArtistContext';

const DEFAULT_ARTIST_IMAGE = 'https://e-cdns-images.dzcdn.net/images/artist/0/500x500-000000-80-0-0.jpg';

export default function FavoriteArtistsScreen({ navigation }) {
  const { favoriteArtists, toggleFavoriteArtist } = useFavoriteArtist();

  const handleUnfavorite = (artist, event) => {
    event.stopPropagation();
    toggleFavoriteArtist(artist);
  };

  const navigateToArtists = () => {
    navigation.getParent()?.navigate('Nghệ sĩ');
  };

  const navigateToArtistDetail = (artist) => {
    navigation.navigate('ArtistDetail', { artistId: artist.id });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nghệ Sĩ Yêu Thích</Text>
      </View>

      {favoriteArtists.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="heart-outline" size={64} color="#B3B3B3" />
          <Text style={styles.emptyText}>Chưa có nghệ sĩ yêu thích</Text>
          <TouchableOpacity 
            style={styles.browseButton}
            onPress={navigateToArtists}
          >
            <Text style={styles.browseButtonText}>Khám phá nghệ sĩ</Text>
          </TouchableOpacity>
        </View>
      ) : (
        favoriteArtists.map((artist) => (
          <TouchableOpacity 
            key={artist.id}
            style={styles.artistCard}
            onPress={() => navigateToArtistDetail(artist)}
          >
            <View style={styles.imageContainer}>
              <LinearGradient
                colors={['rgba(29, 185, 84, 0.1)', 'rgba(29, 185, 84, 0)']}
                style={styles.imageGradient}
              >
                <Image 
                  source={{ uri: artist.picture || artist.picture_medium || DEFAULT_ARTIST_IMAGE }}
                  style={styles.artistImage}
                />
              </LinearGradient>
            </View>
            <View style={styles.artistInfo}>
              <Text style={styles.artistName}>{artist.name}</Text>
              <Text style={styles.artistStats}>
                {artist.nbFans ? `${artist.nbFans.toLocaleString()} người theo dõi` : 'Nghệ sĩ'}
              </Text>
            </View>
            <TouchableOpacity 
              style={styles.favoriteButton}
              onPress={(e) => handleUnfavorite(artist, e)}
            >
              <Ionicons name="heart" size={24} color="#1DB954" />
            </TouchableOpacity>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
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
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
  },
  emptyText: {
    color: '#B3B3B3',
    fontSize: 16,
    marginTop: 16,
    marginBottom: 24,
  },
  browseButton: {
    backgroundColor: '#1DB954',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
  },
  browseButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  artistCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#282828',
  },
  imageContainer: {
    marginRight: 16,
  },
  imageGradient: {
    borderRadius: 32,
    padding: 2,
  },
  artistImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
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
  favoriteButton: {
    padding: 8,
  }
}); 