import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Appbar } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Picker } from '@react-native-picker/picker';

import { API_BASE_URL } from "../config";


const StudentRegisterScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);

  // Dynamic data states
  const [departments, setDepartments] = useState([]);
  const [programmes, setProgrammes] = useState([]);
  const [roles, setRoles] = useState([]);

  const [selectedDepartmentId, setSelectedDepartmentId] = useState('');
  const [selectedProgrammeId, setSelectedProgrammeId] = useState('');
  const [selectedRoleId, setSelectedRoleId] = useState('');

  useEffect(() => {
    fetchDepartments();
    fetchRoles();
  }, []);

  useEffect(() => {
    if (selectedDepartmentId) {
      fetchProgrammes(selectedDepartmentId);
    } else {
      setProgrammes([]);
      setSelectedProgrammeId('');
    }
  }, [selectedDepartmentId]);

  const fetchDepartments = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await axios.get(`${API_BASE_URL}/admin/departments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDepartments(res.data || []);
    } catch (error) {
      console.error('Fetch Departments Error:', error.response?.data || error.message);
      Alert.alert('Error', 'Failed to load departments');
    }
  };

  const fetchProgrammes = async (departmentId) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await axios.get(`${API_BASE_URL}/admin/getprogramme?department=${departmentId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProgrammes(res.data || []);
      setSelectedProgrammeId('');
    } catch (error) {
      console.error('Fetch Programmes Error:', error.response?.data || error.message);
      Alert.alert('Error', 'Failed to load programmes');
    }
  };

  const fetchRoles = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await axios.get(`${API_BASE_URL}/admin/roles`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRoles(res.data || []);
    } catch (error) {
      console.error('Fetch Roles Error:', error.response?.data || error.message);
      Alert.alert('Error', 'Failed to load roles');
    }
  };

  const handleRegister = async () => {
    if (
      !name ||
      !phone ||
      !email ||
      !password ||
      !confirmPassword ||
      !selectedRoleId ||
      !selectedDepartmentId ||
      !selectedProgrammeId
    ) {
      Alert.alert('Error', 'Please fill all fields.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }

    const formData = {
      name,
      phone,
      email,
      password,
      role: selectedRoleId,
      department: selectedDepartmentId,
      programme: selectedProgrammeId,
    };

    try {
      const response = await axios.post(`${API_BASE_URL}/user/signup`, formData, {
        headers: { 'Content-Type': 'application/json' },
      });

      if (response.status === 200 || response.status === 201) {
        Alert.alert('Success', 'Student registered successfully.');
        navigation.goBack();
      } else {
        Alert.alert('Error', 'Failed to register student.');
      }
    } catch (error) {
      console.error('Register Error:', error.response?.data || error.message);
      Alert.alert('Error', error.response?.data?.message || 'Could not connect to server.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Appbar.Header>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Student Register" />
      </Appbar.Header>

      <View style={styles.container}>
        <TextInput
          label="Name"
          value={name}
          onChangeText={setName}
          style={styles.input}
          mode="outlined"
        />

        <TextInput
          label="Phone Number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          style={styles.input}
          mode="outlined"
        />

        <TextInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          style={styles.input}
          mode="outlined"
        />

        <TextInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!passwordVisible}
          style={styles.input}
          mode="outlined"
          right={
            <TextInput.Icon
              icon={passwordVisible ? 'eye-off' : 'eye'}
              onPress={() => setPasswordVisible(!passwordVisible)}
            />
          }
        />

        <TextInput
          label="Confirm Password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry={!confirmPasswordVisible}
          style={styles.input}
          mode="outlined"
          right={
            <TextInput.Icon
              icon={confirmPasswordVisible ? 'eye-off' : 'eye'}
              onPress={() => setConfirmPasswordVisible(!confirmPasswordVisible)}
            />
          }
        />

        {/* Department Picker */}
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={selectedDepartmentId}
            onValueChange={(itemValue) => setSelectedDepartmentId(itemValue)}
          >
            <Picker.Item label="Select Department" value="" />
            {departments.length&&departments.map((dep) => (
              <Picker.Item key={dep._id} label={dep.departmentName || dep.name} value={dep._id} />
            ))}
          </Picker>
        </View>

        {/* Programme Picker */}
        <View style={styles.pickerContainer}>
          <Picker
            enabled={programmes.length > 0}
            selectedValue={selectedProgrammeId}
            onValueChange={(itemValue) => setSelectedProgrammeId(itemValue)}
          >
            <Picker.Item label="Select Programme" value="" />
            {programmes.map((prog) => (
              <Picker.Item key={prog._id} label={prog.programme || prog.name} value={prog._id} />
            ))}
          </Picker>
        </View>

        {/* Role Picker */}
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={selectedRoleId}
            onValueChange={(itemValue) => setSelectedRoleId(itemValue)}
          >
            <Picker.Item label="Select Role" value="" />
            {roles.map((role) => (
              <Picker.Item key={role._id} label={role.name} value={role._id} />
            ))}
          </Picker>
        </View>

        <Button mode="contained" onPress={handleRegister} style={styles.button}>
          Register
        </Button>
      </View>
    </KeyboardAvoidingView>
  );
};

export default StudentRegisterScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  input: {
    marginBottom: 12,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    marginBottom: 12,
  },
  button: {
    marginTop: 20,
  },
});
