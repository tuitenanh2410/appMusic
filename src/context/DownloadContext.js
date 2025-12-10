import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DownloadContext = createContext();

export function DownloadProvider({ children }) { // Tải danh sách bài hát đã tải từ AsyncStorage
  const [downloads, setDownloads] = useState([]); // Danh sách bài hát đã tải
  useEffect(() => { 
    loadDownloads();
  }, []);
//Lưu danh sách bài hát đã tải vào AsyncStorage
  useEffect(() => {
    // AsyncStorage.setItem là phương thức lưu trữ dữ liệu vào phần mềm
    // 'downloads' là khóa lưu trữ danh sách bài hát đã tải
    // JSON.stringify là phương thức chuyển đổi đối tượng JavaScript thành chuỗi JSON
    AsyncStorage.setItem('downloads', JSON.stringify(downloads)); 
  }, [downloads]);

  const loadDownloads = async () => {
    try {
      const data = await AsyncStorage.getItem('downloads'); // Lấy dữ liệu từ phần mềm
      if (data) setDownloads(JSON.parse(data)); // Chuyển đổi chuỗi JSON thành đối tượng JavaScript
    } catch (e) {
      console.error('Error loading downloads', e);
    }
  };

  const addDownload = (song) => { //Thêm bài hát vào downloads nếu chưa tồn tại
    const id = song.id || `${song.title}-${song.artist}`; // id là id của bài hát
    setDownloads((prev) => {
      if (prev.some(item => item.id === id)) return prev;
      return [...prev, { ...song, id }];
    });
  };

  const removeDownload = (id) => { //Xóa bài hát khỏi downloads
    setDownloads((prev) => prev.filter((item) => item.id !== id)); // prev là danh sách bài hát đã tải
  };

  const isDownloaded = (song) => { //Kiểm tra xem bài hát đã tồn tại trong downloads hay chưa     
    return downloads.some(item => item.title === song.title); // some là phương thức kiểm tra xem có tồn tại bài hát trong danh sách hay không    
  };

  return (
    <DownloadContext.Provider value={{ downloads, addDownload, removeDownload, isDownloaded }}>
      {children}
    </DownloadContext.Provider>
  );
}

export function useDownload() { // Sử dụng DownloadContext
  return useContext(DownloadContext); // Trả về context
} 