import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import { Audio } from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AudioContext = createContext();
const RECENT_TRACKS_KEY = '@music_app_recent_tracks'; // Khóa lưu trữ danh sách bài hát gần đây
const MAX_RECENT_TRACKS = 5; // Số lượng bài hát gần đây

export function AudioProvider({ children }) {
  const [sound, setSound] = useState(null);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [playbackPosition, setPlaybackPosition] = useState(0);
  const [playbackDuration, setPlaybackDuration] = useState(0);
  const [playlist, setPlaylist] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isRepeat, setIsRepeat] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [recentTracks, setRecentTracks] = useState([]);
  const soundRef = useRef(null);
  const isMounted = useRef(true);

  useEffect(() => { // useEffect là hook sử dụng khi component được mount
    setupAudio(); 
    loadRecentTracks(); // loadRecentTracks là hàm load danh sách bài hát gần đây
    return () => {
      cleanup();
      isMounted.current = false;
    };
  }, []);

  const setupAudio = async () => { // setupAudio là hàm setup âm thanh
    try {
      await Audio.setAudioModeAsync({
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
        interruptionModeAndroid: Audio.INTERRUPTION_MODE_ANDROID_DUCK_OTHERS,
        interruptionModeIOS: Audio.INTERRUPTION_MODE_IOS_DO_NOT_MIX
      });
    } catch (error) {
      console.error('Lỗi thiết lập âm thanh:', error);
    }
  };

  const loadRecentTracks = async () => { // loadRecentTracks là hàm load danh sách bài hát gần đây
    try {
      const savedTracks = await AsyncStorage.getItem(RECENT_TRACKS_KEY); 
      // AsyncStorage là một phương thức lưu trữ dữ liệu trong phần mềm
      // AsyncStorage.getItem là phương thức lấy dữ liệu từ phần mềm
      // RECENT_TRACKS_KEY là khóa lưu trữ danh sách bài hát gần đây
      // savedTracks là dữ liệu lưu trữ trong phần mềm
      if (savedTracks) {
        const tracks = JSON.parse(savedTracks); 
        // JSON.parse là phương thức chuyển đổi chuỗi JSON thành đối tượng JavaScript
        setRecentTracks(tracks.slice(0, MAX_RECENT_TRACKS)); 
        // setRecentTracks là hàm set danh sách bài hát gần đây
      }
    } catch (error) {
      console.error('Lỗi khi tải danh sách bài hát gần đây:', error);
    }
  };

  const unloadCurrentSound = async () => {
    try {
      if (soundRef.current) {
        const status = await soundRef.current.getStatusAsync(); 
        // soundRef.current.getStatusAsync() là phương thức lấy trạng thái của âm thanh
        if (status.isLoaded) {
          // isLoaded là trạng thái của âm thanh
          await soundRef.current.stopAsync();
          // soundRef.current.stopAsync() là phương thức dừng âm thanh
          await soundRef.current.unloadAsync();
          // soundRef.current.unloadAsync() là phương thức dỡ âm thanh
        }
        soundRef.current = null;
        setSound(null);
      }
    } catch (error) {
      console.error('Lỗi khi dỡ âm thanh:', error);
    }
  };

  const addToRecentTracks = async (song) => { // addToRecentTracks là hàm thêm bài hát vào danh sách bài hát gần đây
    if (!song) return;
    try {
      const filteredTracks = recentTracks.filter(track => track.id !== song.id);
      // filteredTracks là danh sách bài hát gần đây sau khi loại bỏ bài hát hiện tại
      const updatedTracks = [song, ...filteredTracks].slice(0, MAX_RECENT_TRACKS);
      // updatedTracks là danh sách bài hát gần đây sau khi thêm bài hát hiện tại
      setRecentTracks(updatedTracks);
      // setRecentTracks là hàm set danh sách bài hát gần đây
      await AsyncStorage.setItem(RECENT_TRACKS_KEY, JSON.stringify(updatedTracks));
      // AsyncStorage.setItem là phương thức lưu trữ dữ liệu vào phần mềm
      // RECENT_TRACKS_KEY là khóa lưu trữ danh sách bài hát gần đây
      // JSON.stringify là phương thức chuyển đổi đối tượng JavaScript thành chuỗi JSON
    } catch (error) {
      console.error('Lỗi khi lưu bài hát vào danh sách gần đây:', error);
    }
  };

  const loadAudio = useCallback(async (song) => {
    if (!song?.url || !isMounted.current) return;

    try {
      setIsLoading(true);

      // Unload current sound first
      await unloadCurrentSound();

      // Create and load new sound
      const { sound: newSound } = await Audio.Sound.createAsync( 
        // Audio.Sound.createAsync là phương thức tạo và tải âm thanh mới
        { uri: song.url },
        // uri là đường dẫn âm thanh
        { shouldPlay: true, progressUpdateIntervalMillis: 1000 },
        // shouldPlay là trạng thái phát âm thanh
        // progressUpdateIntervalMillis là khoảng thời gian cập nhật tiến trình phát âm thanh
        onPlaybackStatusUpdate
      );

      if (!isMounted.current) {
        await newSound.unloadAsync();
        return;
      }

      soundRef.current = newSound;
      setSound(newSound);
      setCurrentSong(song);
      setIsPlaying(true);
      addToRecentTracks(song);
    } catch (error) {
      console.error('Lỗi tải âm thanh:', error, song.url);
      setIsPlaying(false);
      setCurrentSong(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const onPlaybackStatusUpdate = useCallback((status) => {
    if (!isMounted.current) return;

    if (status.isLoaded) {
      setPlaybackPosition(status.positionMillis || 0);
      setPlaybackDuration(status.durationMillis || 0);
      setIsPlaying(status.isPlaying);

      if (status.didJustFinish && !status.isPlaying) {
        playNext();
      }
    } else if (status.error) {
      console.error('Lỗi phát:', status.error);
      setIsPlaying(false);
    }
  }, []);

  const play = useCallback(async (song) => {
    if (!song) return;

    try {
      if (!currentSong || currentSong.id !== song.id) {
        // Nếu là bài hát mới, thêm vào playlist nếu chưa có
        let index = playlist.findIndex(s => s.id === song.id);
        if (index === -1) {
          setPlaylist(prev => [...prev, song]);
          index = playlist.length;
        }
        setCurrentIndex(index);
        await loadAudio(song);
      } else if (soundRef.current) {
        // Nếu là bài hát hiện tại, toggle play/pause
        const status = await soundRef.current.getStatusAsync();
        if (status.isLoaded) {
          if (status.isPlaying) {
            await soundRef.current.pauseAsync();
            setIsPlaying(false);
          } else {
            await soundRef.current.playAsync();
            setIsPlaying(true);
          }
        } else {
          // Nếu sound bị unload, load lại
          await loadAudio(song);
        }
      }
    } catch (error) {
      console.error('Lỗi phát âm thanh:', error);
      // Thử load lại audio nếu có lỗi
      try {
        await loadAudio(song);
      } catch (retryError) {
        console.error('Lỗi thử lại phát âm thanh:', retryError);
        setIsPlaying(false);
      }
    }
  }, [currentSong, playlist, loadAudio]);

  const pause = async () => {
    try {
      if (soundRef.current) {
        const status = await soundRef.current.getStatusAsync();
        if (status.isLoaded && status.isPlaying) {
          await soundRef.current.pauseAsync();
          setIsPlaying(false);
        }
      }
    } catch (error) {
      console.error('Lỗi tạm dừng:', error);
    }
  };

  const cleanup = async () => {
    try {
      await unloadCurrentSound();
      setCurrentSong(null);
      setIsPlaying(false);
      setPlaybackPosition(0);
      setPlaybackDuration(0);
      setPlaylist([]);
      setCurrentIndex(-1);
      setIsRepeat(false);
      setIsShuffle(false);
    } catch (error) {
      console.error('Lỗi cleanup audio:', error);
    }
  };

  const playNext = useCallback(async () => {
    if (playlist.length === 0) return;
    
    try {
      let nextIndex;
      if (isShuffle) {
        do {
          nextIndex = Math.floor(Math.random() * playlist.length);
        } while (nextIndex === currentIndex && playlist.length > 1);
      } else {
        nextIndex = currentIndex + 1;
        if (nextIndex >= playlist.length) {
          if (isRepeat) {
            nextIndex = 0;
          } else {
            setIsPlaying(false);
            return;
          }
        }
      }

      setCurrentIndex(nextIndex);
      const nextSong = playlist[nextIndex];
      if (nextSong) {
        await loadAudio(nextSong);
      }
    } catch (error) {
      console.error('Lỗi chuyển bài tiếp theo:', error);
      setIsPlaying(false);
    }
  }, [currentIndex, isRepeat, isShuffle, playlist, loadAudio]);

  const playPrevious = useCallback(async () => {
    if (playlist.length === 0) return;
    
    try {
      let prevIndex = currentIndex - 1;
      if (prevIndex < 0) {
        prevIndex = isRepeat ? playlist.length - 1 : 0;
      }

      setCurrentIndex(prevIndex);
      const prevSong = playlist[prevIndex];
      if (prevSong) {
        await loadAudio(prevSong);
      }
    } catch (error) {
      console.error('Lỗi chuyển bài trước:', error);
      setIsPlaying(false);
    }
  }, [currentIndex, isRepeat, playlist, loadAudio]);

  const seekTo = async (position) => {
    try {
      if (soundRef.current && position >= 0) {
        await soundRef.current.setPositionAsync(position);
      }
    } catch (error) {
      console.error('Lỗi tua:', error);
    }
  };

  const addToPlaylist = (song) => {
    if (!playlist.some(s => s.id === song.id)) {
      setPlaylist(prev => [...prev, song]);
    }
  };

  const toggleRepeat = () => setIsRepeat(prev => !prev);
  const toggleShuffle = () => setIsShuffle(prev => !prev);

  const formatTime = (millis) => {
    if (!millis || typeof millis !== 'number') return '0:00';
    const minutes = Math.floor(millis / 60000);
    const seconds = ((millis % 60000) / 1000).toFixed(0);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <AudioContext.Provider
      value={{
        sound,
        currentSong,
        isPlaying,
        isLoading,
        playbackPosition,
        playbackDuration,
        playlist,
        currentIndex,
        isRepeat,
        isShuffle,
        recentTracks,
        play,
        pause,
        playNext,
        playPrevious,
        seekTo,
        addToPlaylist,
        toggleRepeat,
        toggleShuffle,
        cleanup,
        formatTime
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudio phải được sử dụng trong AudioProvider');
  }
  return context;
}