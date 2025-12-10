import React, { useState, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ScrollView, TextInput, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useStorage } from '../context/StorageContext';
import { useAudio } from '../context/AudioContext';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function ProfileScreen() {
  const navigation = useNavigation();
  const { currentUser, logout, updateUser } = useStorage();
  const { cleanup } = useAudio();
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [editedAvatar, setEditedAvatar] = useState('');

  useEffect(() => {
    if (currentUser) {
      setEditedName(currentUser.name);
      setEditedAvatar(currentUser.avatar || 'https://cdn2.tuoitre.vn/zoom/700_525/471584752817336320/2025/4/16/jack-2-1744777392408827992167-84-0-447-694-crop-17447774526891071202926.jpg');
    }
  }, [currentUser]);

  const handleLogout = () => {
    Alert.alert(
      'Đăng xuất',
      'Bạn có chắc chắn muốn đăng xuất?',
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Đăng xuất', 
          onPress: async () => {
            await cleanup(); // Cleanup audio before logging out
            logout();
            navigation.replace('Login');
          }, 
          style: 'destructive' 
        }
      ]
    );
  };

  const handleEditProfile = () => {
    setIsEditing(true);
  };

  const handleSaveProfile = async () => {
    if (editedName.trim() === '') {
      Alert.alert('Lỗi', 'Tên không được để trống');
      return;
    }
    try {
      const updatedUser = {
        ...currentUser,
        name: editedName,
        avatar: editedAvatar
      };
      await updateUser(updatedUser);
      setIsEditing(false);
      Alert.alert('Thành công', 'Cập nhật thông tin thành công');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể cập nhật thông tin');
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Lỗi', 'Cần quyền truy cập thư viện ảnh');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setEditedAvatar(result.assets[0].uri);
    }
  };

  if (!currentUser) {
    return (
      <LinearGradient colors={['#121212', '#121212']} style={styles.container}>
        <Text style={styles.errorText}>Vui lòng đăng nhập</Text>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#121212', '#121212']} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={isEditing ? pickImage : null} style={styles.avatarContainer}>
            <Image
              source={{ uri: isEditing ? editedAvatar : currentUser.avatar || editedAvatar }} 
              style={styles.profileImage}
            />
            {isEditing && (
              <View style={styles.editAvatarOverlay}>
                <Ionicons name="camera" size={24} color="#FFFFFF" />
              </View>
            )}
          </TouchableOpacity>
          <View style={styles.userInfo}>
            {isEditing ? (
              <TextInput
                style={styles.nameInput}
                value={editedName}
                onChangeText={setEditedName}
                placeholder="Nhập tên mới"
                placeholderTextColor="#B3B3B3"
              />
            ) : (
              <Text style={styles.userName}>{currentUser.name}</Text>
            )}
            <Text style={styles.userEmail}>{currentUser.email}</Text>
          </View>
        </View>

        {/* Edit/Save Button */}
        <TouchableOpacity
          style={[styles.actionButton, isEditing && styles.saveButton]}
          onPress={isEditing ? handleSaveProfile : handleEditProfile}
        >
          <Text style={styles.actionButtonText}>
            {isEditing ? 'Lưu thay đổi' : 'Chỉnh sửa hồ sơ'}
          </Text>
        </TouchableOpacity>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Tài khoản</Text>
          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="person-outline" size={24} color="#B3B3B3" />
            <Text style={styles.menuItemText}>Hồ sơ</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="card-outline" size={24} color="#B3B3B3" />
            <Text style={styles.menuItemText}>Gói Premium</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="settings-outline" size={24} color="#B3B3B3" />
            <Text style={styles.menuItemText}>Cài đặt</Text>
          </TouchableOpacity>
        </View>



        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Khác</Text>
          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="help-circle-outline" size={24} color="#B3B3B3" />
            <Text style={styles.menuItemText}>Trợ giúp</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="information-circle-outline" size={24} color="#B3B3B3" />
            <Text style={styles.menuItemText}>Giới thiệu</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#B3B3B3" />
            <Text style={styles.menuItemText}>Đăng xuất</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  errorText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 32,
  },
  header: {
    padding: 16,
    paddingTop: 60,
    alignItems: 'center',
  },
  avatarContainer: {
    marginBottom: 16,
  },
  profileImage: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderColor: '#1DB954',
  },
  editAvatarOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#1DB954',
    borderRadius: 20,
    padding: 8,
  },
  userInfo: {
    alignItems: 'center',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: '#B3B3B3',
  },
  nameInput: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#1DB954',
    paddingBottom: 4,
    minWidth: 200,
  },
  actionButton: {
    backgroundColor: '#1DB954',
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 32,
    marginHorizontal: 32,
    marginTop: 16,
    marginBottom: 32,
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: '#1DB954',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  menuSection: {
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    paddingLeft: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  menuItemText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginLeft: 16,
  },
});