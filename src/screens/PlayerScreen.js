import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Dimensions, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { Audio } from 'expo-av';
import { useAudio } from '../context/AudioContext';

const { width } = Dimensions.get('window');

export default function PlayerScreen({ route, navigation }) {
  const { song } = route.params;
  const { 
    currentSong, 
    isPlaying, 
    playbackPosition, 
    playbackDuration,
    play, 
    pause,
    playNext,
    playPrevious,
    seekTo
  } = useAudio();
  const [isFavorite, setIsFavorite] = useState(false);
  const [sound, setSound] = useState(null);

  useEffect(() => {
    if (!currentSong || currentSong.title !== song.title) {
      play(song);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [song]);

  const setupAudio = async () => {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
      });

      if (!song.url) {
        Alert.alert('Lỗi', 'Không tìm thấy URL bài hát');
        return;
      }

      let source;
      // Nếu là require local asset (kiểu số), dùng trực tiếp
      if (typeof song.url === 'number') {
        source = song.url;
      } else if (typeof song.url === 'string') {
        source = { uri: song.url };
      } else if (song.url && song.url.uri) {
        source = song.url;
      } else {
        Alert.alert('Lỗi', 'Định dạng URL bài hát không hợp lệ');
        return;
      }

      const { sound: newSound } = await Audio.Sound.createAsync(
        source,
        { shouldPlay: true },
        onPlaybackStatusUpdate
      );
      setSound(newSound);
    } catch (error) {
      console.log('Error loading sound:', error);
      Alert.alert('Lỗi', 'Không thể phát bài hát này');
    }
  };

  const onPlaybackStatusUpdate = (status) => {
    if (status.isLoaded) {
      seekTo(status.positionMillis);
    }
  };

  const togglePlayPause = () => {
    if (currentSong) {
      if (isPlaying) {
        pause();
      } else {
        play(currentSong);
      }
    }
  };

  const handleSeek = (value) => {
    seekTo(value * playbackDuration);
  };

  const formatTime = (millis) => {
    if (!millis) return '0:00';
    const minutes = Math.floor(millis / 60000);
    const seconds = ((millis % 60000) / 1000).toFixed(0);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
  };

  if (!currentSong) {
    return (
      <View style={styles.container}>
        <Text style={styles.noSongText}>Không có bài hát nào đang phát</Text>
      </View>
    );
  }

  return (
    <LinearGradient colors={['#282828', '#121212']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-down" size={30} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Đang phát</Text>
        <TouchableOpacity>
          <Ionicons name="ellipsis-horizontal" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.songInfo}>
        <Image source={{ uri: currentSong?.cover }} style={styles.cover} />
        <Text style={styles.title}>{currentSong?.title}</Text>
        <Text style={styles.artist}>{currentSong?.artist}</Text>
      </View>

      <View style={styles.progressContainer}>
        <Slider
          style={styles.progressBar}
          minimumValue={0}
          maximumValue={1}
          value={playbackDuration ? playbackPosition / playbackDuration : 0}
          onSlidingComplete={handleSeek}
          minimumTrackTintColor="#1DB954"
          maximumTrackTintColor="#4f4f4f"
          thumbTintColor="#1DB954"
        />
        <View style={styles.timeContainer}>
          <Text style={styles.timeText}>{formatTime(playbackPosition)}</Text>
          <Text style={styles.timeText}>{formatTime(playbackDuration)}</Text>
        </View>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity onPress={playPrevious}>
          <Ionicons name="play-skip-back" size={35} color="#FFFFFF" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.playButton} onPress={togglePlayPause}>
          <Ionicons 
            name={isPlaying ? "pause" : "play"} 
            size={35} 
            color="#000000" 
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={playNext}>
          <Ionicons name="play-skip-forward" size={35} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.extraControls}>
        <TouchableOpacity onPress={toggleFavorite}>
          <Ionicons 
            name={isFavorite ? "heart" : "heart-outline"} 
            size={24} 
            color={isFavorite ? "#1DB954" : "#B3B3B3"} 
          />
        </TouchableOpacity>
        <TouchableOpacity>
          <Ionicons name="download-outline" size={24} color="#B3B3B3" />
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  songInfo: {
    alignItems: 'center',
    marginBottom: 30,
  },
  cover: {
    width: width * 0.7,
    height: width * 0.7,
    borderRadius: 20,
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  artist: {
    fontSize: 16,
    color: '#B3B3B3',
  },
  progressContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  progressBar: {
    width: '100%',
    height: 40,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -12,
  },
  timeText: {
    color: '#B3B3B3',
    fontSize: 12,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 48,
  },
  playButton: {
    backgroundColor: '#1DB954',
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  extraControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
    paddingHorizontal: 100,
  },
  noSongText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 100,
  }
}); 