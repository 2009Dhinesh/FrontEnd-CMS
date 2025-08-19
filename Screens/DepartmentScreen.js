// Screens/DepartmentScreen.js
import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native'; // ✅ Navigation hook

import { API_BASE_URL } from "../config";


const DepartmentScreen = () => {
  const navigation = useNavigation(); // ✅ Hook for navigation

  const [departmentName, setDepartmentName] = useState('');
  const [shortName, setShortName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddDepartment = async () => {
    if (!departmentName.trim() || !shortName.trim()) {
      Alert.alert('Validation Error', 'All fields are required.');
      return;
    }

    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      console.log('📦 Token from storage:', token);

      if (!token) {
        Alert.alert('Auth Error', 'Please log in again.');
        return;
      }

      const payload = {
        departmentName: departmentName.trim(),
        shortName: shortName.trim(),
      };

      console.log('📤 Sending request to:', `${API_BASE_URL}/admin/departments`);
      console.log('📤 Payload:', payload);

      const res = await axios.post(`${API_BASE_URL}/admin/departments`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        timeout: 5000,
      });

      console.log('✅ Department Added:', res.data);

      Alert.alert('Success', 'Department added successfully!');
      setDepartmentName('');
      setShortName('');
    } catch (error) {
      if (error.response) {
        console.error('❌ Backend Error:', error.response.data);
        Alert.alert('Error', error.response.data.message || 'Server error.');
      } else if (error.request) {
        console.error('❌ Network Error: No response from server');
        Alert.alert('Error', 'Cannot reach server. Check IP, port, and network.');
      } else {
        console.error('❌ Unexpected Error:', error.message);
        Alert.alert('Error', 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={styles.title}>Add Department</Text>

      <TextInput
        label="Department Name"
        value={departmentName}
        onChangeText={setDepartmentName}
        style={styles.input}
      />

      <TextInput
        label="Short Name"
        value={shortName}
        onChangeText={setShortName}
        style={styles.input}
      />

      <Button
        mode="contained"
        onPress={handleAddDepartment}
        loading={loading}
        disabled={loading}
        style={styles.button}
      >
        Add Department
      </Button>

      {/* ✅ New View Departments Button */}
      <Button
        mode="outlined"
        onPress={() => navigation.navigate('DepartmentViewScreen')}
        style={styles.button}
      >
        View Departments
      </Button>
    </KeyboardAvoidingView>
  );
};

export default DepartmentScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
    paddingTop: 90
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    marginBottom: 16,
  },
  button: {
    marginTop: 10,
  },
});
