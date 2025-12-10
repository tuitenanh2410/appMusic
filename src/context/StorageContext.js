import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAudio } from './AudioContext';

const StorageContext = createContext();

export function StorageProvider({ children }) {
  const [playlists, setPlaylists] = useState([]); //  Danh sách playlist
  const [users, setUsers] = useState([]); // Danh sách tài khoản
  const [currentUser, setCurrentUser] = useState(null); // Tài khoản đang đăng nhập
  const { cleanup } = useAudio();

  // Load dữ liệu khi app khởi động
  useEffect(() => { 
    loadData();
  }, []);

  // Load dữ liệu từ AsyncStorage
  const loadData = async () => {
    try {
      const playlistsData = await AsyncStorage.getItem('playlists'); 
      // playlistsData là dữ liệu lưu trữ trong phần mềm
      const usersData = await AsyncStorage.getItem('users');
      // usersData là dữ liệu lưu trữ trong phần mềm
      const currentUserData = await AsyncStorage.getItem('currentUser');
      // currentUserData là dữ liệu lưu trữ trong phần mềm
      
      if (playlistsData) {
        setPlaylists(JSON.parse(playlistsData));
        // JSON.parse là phương thức chuyển đổi chuỗi JSON thành đối tượng JavaScript
      }
      if (usersData) {
        setUsers(JSON.parse(usersData));
        // JSON.parse là phương thức chuyển đổi chuỗi JSON thành đối tượng JavaScript
      }
      if (currentUserData) {
        setCurrentUser(JSON.parse(currentUserData));
        // JSON.parse là phương thức chuyển đổi chuỗi JSON thành đối tượng JavaScript
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  // Lưu danh sách playlist
  const savePlaylists = async (newPlaylists) => {
    try {
      await AsyncStorage.setItem('playlists', JSON.stringify(newPlaylists));
      setPlaylists(newPlaylists);
    } catch (error) {
      console.error('Error saving playlists:', error);
    }
  };

  // Thêm tài khoản mới
  const addUser = async (userData) => {
    try {
      const updatedUsers = [...users, userData];
      await AsyncStorage.setItem('users', JSON.stringify(updatedUsers));
      setUsers(updatedUsers);
    } catch (error) {
      console.error('Error saving user:', error);
    }
  };

  // Đăng nhập: lưu user hiện tại
  const setLoginUser = async (userData) => {
    try {
      await AsyncStorage.setItem('currentUser', JSON.stringify(userData));
      setCurrentUser(userData);
    } catch (error) {
      console.error('Error saving current user:', error);
    }
  };

  // Đăng xuất
  const logout = async () => {
    try {
      await cleanup();
      await AsyncStorage.removeItem('currentUser');
      setCurrentUser(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  // Cập nhật thông tin user
  const updateUser = async (updatedUser) => {
    try {
      const updatedUsers = users.map(user => 
        user.email === updatedUser.email ? updatedUser : user
      );
      await AsyncStorage.setItem('users', JSON.stringify(updatedUsers));
      setUsers(updatedUsers);

      if (currentUser && currentUser.email === updatedUser.email) {
        await AsyncStorage.setItem('currentUser', JSON.stringify(updatedUser));
        setCurrentUser(updatedUser);
      }
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  return (
    <StorageContext.Provider value={{
      playlists,
      users,
      currentUser,
      savePlaylists,
      addUser,
      setLoginUser,
      logout,
      updateUser,
    }}>
      {children}
    </StorageContext.Provider>
  );
}

export const useStorage = () => useContext(StorageContext); 