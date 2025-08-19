import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import {
  Text,
  Card,
  Appbar,
  ActivityIndicator,
  IconButton,
  Dialog,
  Portal,
  Button,
  TextInput,
  Menu
} from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

import { API_BASE_URL } from "../config";


const UserScreen = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const [searchVisible, setSearchVisible] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [filterVisible, setFilterVisible] = useState(false);
  const [selectedDept, setSelectedDept] = useState('All');

  const [editVisible, setEditVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRole, setEditRole] = useState('');

  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    fetchDepartments();
    fetchUsers();
  }, []);

  // Fetch all users, optionally filter by department _id
const fetchUsers = async (departmentId = 'All') => {
  try {
    setLoading(true);
    const token = await AsyncStorage.getItem("token");
    if (!token) {
      Alert.alert("❌ Error", "No token found. Please log in.");
      return;
    }

    let url = `${API_BASE_URL}/admin/getAllUsers`;
    if (departmentId !== 'All') {
      url += `?department=${departmentId}`;  // send _id, not name
    }

    const res = await axios.get(url, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = Array.isArray(res.data?.data) ? res.data.data : [];
    setUsers(data);
    setSelectedDept(departmentId);
  } catch (err) {
    console.error("❌ Fetch Users Error:", err.response?.data || err.message);
    Alert.alert("❌ Error", err.response?.data?.message || "Failed to fetch users");
    setUsers([]);
  } finally {
    setLoading(false);
  }
};


  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      if (!token) return Alert.alert('Auth Error', 'Please log in again.');

      const res = await axios.get(`${API_BASE_URL}/admin/departments`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDepartments(res.data?.data || []);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch departments.');
    } finally {
      setLoading(false);
    }
  };

  const openEditDialog = (user) => {
    setSelectedUser(user);
    setEditName(user.name || '');
    setEditEmail(user.email || '');
    setEditPhone(user.phone || '');
    setEditRole(user.role || '');
    setEditVisible(true);
  };

  const closeEditDialog = () => {
    setEditVisible(false);
    setSelectedUser(null);
  };

  const handleUpdateUser = async () => {
    if (!editName.trim() || !editEmail.trim() || !editRole.trim()) {
      return Alert.alert('Validation', 'Name, Email, and Role are required');
    }

    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      await axios.put(`${API_BASE_URL}/admin/users/${selectedUser._id}`, {
        name: editName.trim(),
        email: editEmail.trim(),
        phone: editPhone.trim(),
        role: editRole.trim(),
      }, { headers: { Authorization: `Bearer ${token}` } });

      Alert.alert('Success', 'User updated successfully');
      fetchUsers(selectedDept);
      closeEditDialog();
    } catch (error) {
      console.error('Update User Error:', error.response?.data || error.message);
      Alert.alert('Error', error.response?.data?.message || 'Failed to update user');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = (userId) => {
    Alert.alert('Delete User', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteUser(userId) }
    ]);
  };

  const deleteUser = async (userId) => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      await axios.delete(`${API_BASE_URL}/admin/users/${userId}`, { headers: { Authorization: `Bearer ${token}` } });
      Alert.alert('Success', 'User deleted successfully');
      fetchUsers(selectedDept);
    } catch (error) {
      console.error('Delete User Error:', error.response?.data || error.message);
      Alert.alert('Error', error.response?.data?.message || 'Failed to delete user');
    } finally {
      setLoading(false);
    }
  };

  // Search filter by name, email, or department
  const filteredUsers = users.filter(user =>
    user.name?.toLowerCase().includes(searchText.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchText.toLowerCase()) ||
    user.department?.name?.toLowerCase().includes(searchText.toLowerCase())
  );

  const renderUser = ({ item }) => (
    <Card style={styles.card}>
      <Card.Title
        title={item.name}
        subtitle={`Email: ${item.email}`}
        right={() => (
          <>
            <IconButton icon="pencil" onPress={() => openEditDialog(item)} />
            <IconButton icon="delete" color="red" onPress={() => handleDeleteUser(item._id)} />
          </>
        )}
      />
      <Card.Content>
        <Text>Role: {item.role || 'N/A'}</Text>
        <Text>Department: {item.department?.name || 'N/A'}</Text>
        <Text>Phone: {item.phone || 'N/A'}</Text>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <Appbar.Header>
        {searchVisible ? (
          <TextInput
            placeholder="Search users..."
            value={searchText}
            onChangeText={setSearchText}
            style={{ flex: 1, backgroundColor: '#fff', height: 40 }}
          />
        ) : (
          <Appbar.Content title="User List" />
        )}
        <Appbar.Action
          icon={searchVisible ? "close" : "magnify"}
          onPress={() => {
            setSearchVisible(!searchVisible);
            if (!searchVisible) setSearchText('');
          }}
        />
        <Menu
          visible={filterVisible}
          onDismiss={() => setFilterVisible(false)}
          anchor={<Appbar.Action icon="filter" onPress={() => setFilterVisible(true)} />}
        >
          <Menu.Item
            onPress={() => { fetchUsers('All'); setFilterVisible(false); }}
            title="All Departments"
          />
          {departments.map((dept) => (
            <Menu.Item
              key={dept._id.toString()}
              onPress={() => { fetchUsers(dept._id); setFilterVisible(false); }}  // send _id
              title={dept.name || 'Unknown'}
            />
          ))}
        </Menu>

        <Appbar.Action icon="refresh" onPress={() => fetchUsers(selectedDept)} />
      </Appbar.Header>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 20 }} size="large" />
      ) : filteredUsers.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text>No users found.</Text>
        </View>
      ) : (
        <FlatList
          data={filteredUsers}
          keyExtractor={item => item._id.toString()}
          renderItem={renderUser}
          contentContainerStyle={{ padding: 16 }}
        />
      )}

      <Portal>
        <Dialog visible={editVisible} onDismiss={closeEditDialog}>
          <Dialog.Title>Edit User</Dialog.Title>
          <Dialog.Content>
            <TextInput label="Name" value={editName} onChangeText={setEditName} mode="outlined" style={styles.input} />
            <TextInput label="Email" value={editEmail} onChangeText={setEditEmail} keyboardType="email-address" mode="outlined" style={styles.input} />
            <TextInput label="Phone" value={editPhone} onChangeText={setEditPhone} keyboardType="phone-pad" mode="outlined" style={styles.input} />
            <TextInput label="Role" value={editRole} onChangeText={setEditRole} mode="outlined" style={styles.input} />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={closeEditDialog}>Cancel</Button>
            <Button onPress={handleUpdateUser} loading={loading} disabled={loading}>Save</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
};

export default UserScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  card: { marginBottom: 12 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  input: { marginBottom: 12 },
});
