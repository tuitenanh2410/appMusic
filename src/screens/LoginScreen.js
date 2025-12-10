import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, SafeAreaView, ScrollView } from 'react-native';
import { useStorage } from '../context/StorageContext';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function LoginScreen({ navigation }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [notRobot, setNotRobot] = useState(false);
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { users, addUser, setLoginUser } = useStorage();

  const handleLogin = () => { 
    if (email && password) { 
      const found = users.find(u => u.email === email && u.password === password); 
      if (found) {
        setError('');
        setLoginUser(found);
        navigation.replace('MainApp');
      } else {
        setError('Sai tên đăng nhập hoặc mật khẩu');
      }
    } else {
      setError('Vui lòng nhập email và mật khẩu');
    }
  };
//users danh sách tất cả các user
// currentUser là user hiện tại
// addUser là hàm thêm user mới
// setLoginUser là hàm đăng nhập user
// navigation.replace('MainApp') là hàm chuyển sang trang chính
  const handleSignUp = () => {
    if (email && password && name && notRobot) {
      if (users.some(u => u.email === email)) {
        setError('Email đã được đăng ký');
        return;
      }
      const newUser = { email, password, name };
      addUser(newUser);
      setSuccess('Đăng ký thành công!');
      setIsSignUp(false);
      setError('');
    } else {
      setError('Vui lòng điền đầy đủ thông tin và xác minh bạn không phải là robot');
    }
  };

  return (
    <LinearGradient 
      colors={['#121212', '#121212']} 
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Logo */}
          <View style={styles.logoContainer}>
            <Text style={styles.logo}>
              <Text style={{ color: '#1DB954' }}>AV</Text>
              <Text style={{ color: '#FFFFFF' }}>-Music</Text>
            </Text>
          </View>

          {/* Title */}
          <Text style={styles.title}>
            {isSignUp ? 'Create account' : 'Login to AV-Music'}
          </Text>

          {/* Error/Success Messages */}
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {success && !isSignUp ? <Text style={styles.success}>{success}</Text> : null}

          {/* Sign Up Fields */}
          {isSignUp && (
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your name"
                placeholderTextColor="#B3B3B3"
                value={name}
                onChangeText={setName}
              />
            </View>
          )}

          {/* Email Field */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Email address</Text>
            <TextInput
              style={styles.input}
              placeholder="name@domain.com"
              placeholderTextColor="#B3B3B3"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          {/* Password Field */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={[styles.input, styles.passwordInput]}
                placeholder="Password"
                placeholderTextColor="#B3B3B3"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity 
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons 
                  name={showPassword ? "eye-off" : "eye"} 
                  size={24} 
                  color="#B3B3B3" 
                />
              </TouchableOpacity>
            </View>
            {!isSignUp && (
              <TouchableOpacity
                style={styles.forgotPasswordLink}
                onPress={() => navigation.navigate('ForgotPassword')}
              >
                <Text style={styles.forgotPasswordText}>Quên mật khẩu?</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Robot Check for Sign Up */}
          {isSignUp && (
            <TouchableOpacity
              style={styles.robotBox}
              onPress={() => setNotRobot(!notRobot)}
              activeOpacity={0.7}
            >
              <View style={[styles.checkbox, notRobot && styles.checkboxChecked]}>
                {notRobot && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
              </View>
              <Text style={styles.robotText}>I'm not a robot</Text>
            </TouchableOpacity>
          )}

          {/* Action Button */}
          <TouchableOpacity
            style={styles.actionButton}
            onPress={isSignUp ? handleSignUp : handleLogin}
          >
            <Text style={styles.actionButtonText}>
              {isSignUp ? 'Create account' : 'Log In'}
            </Text>
          </TouchableOpacity>

          {/* Toggle Sign Up/Login */}
          <TouchableOpacity
            style={styles.toggleContainer}
            onPress={() => {
              setError('');
              setSuccess('');
              setIsSignUp(!isSignUp);
            }}
          >
            <Text style={styles.toggleText}>
              {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
              <Text style={styles.toggleLink}>
                {isSignUp ? 'Log in' : 'Sign up'}
              </Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    fontSize: 42,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 32,
    textAlign: 'center',
  },
  error: {
    color: '#F15E6C',
    marginBottom: 16,
    textAlign: 'center',
  },
  success: {
    color: '#1DB954',
    marginBottom: 16,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#282828',
    borderRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#727272',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#282828',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#727272',
  },
  passwordInput: {
    flex: 1,
    borderWidth: 0,
    backgroundColor: 'transparent',
  },
  eyeIcon: {
    padding: 12,
  },
  robotBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#1DB954',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#1DB954',
    borderColor: '#1DB954',
  },
  robotText: {
    color: '#FFFFFF',
    fontSize: 14,
  },
  actionButton: {
    backgroundColor: '#1DB954',
    borderRadius: 500,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  actionButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  toggleContainer: {
    alignItems: 'center',
  },
  toggleText: {
    color: '#B3B3B3',
    fontSize: 14,
  },
  toggleLink: {
    color: '#FFFFFF',
    textDecorationLine: 'underline',
  },
  forgotPasswordLink: {
    alignSelf: 'flex-end',
    marginTop: 8,
  },
  forgotPasswordText: {
    color: '#1DB954',
    fontSize: 14,
  },
}); 