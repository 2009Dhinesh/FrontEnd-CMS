import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, FlatList } from 'react-native';
import { TextInput, Button, Card, Title, Appbar, IconButton, Text } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

import { API_BASE_URL } from "../config";


const RoleScreen = () => {
  const [roles, setRoles] = useState([]);
  const [roleName, setRoleName] = useState('');
  const [roleDescription, setRoleDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState(null); // null = adding new

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      const res = await axios.get(`${API_BASE_URL}/admin/roles`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRoles(res.data || []);
    } catch (error) {
      console.error('Fetch Roles Error:', error.response?.data || error.message);
      Alert.alert('Error', 'Failed to fetch roles');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setRoleName('');
    setRoleDescription('');
    setEditingRoleId(null);
  };

  const handleAddOrUpdateRole = async () => {
    if (!roleName.trim()) {
      Alert.alert('Validation', 'Role name cannot be empty');
      return;
    }

    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');

      if (editingRoleId) {
        // Update existing role
        await axios.put(
          `${API_BASE_URL}/admin/roles/${editingRoleId}`,
          { name: roleName.trim(), description: roleDescription.trim() },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        Alert.alert('Success', 'Role updated successfully');
      } else {
        // Add new role
        await axios.post(
          `${API_BASE_URL}/admin/roles`,
          { name: roleName.trim(), description: roleDescription.trim() },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        Alert.alert('Success', 'Role added successfully');
      }

      resetForm();
      fetchRoles();
    } catch (error) {
      console.error('Save Role Error:', error.response?.data || error.message);
      Alert.alert('Error', error.response?.data?.message || 'Failed to save role');
    } finally {
      setLoading(false);
    }
  };

  const handleEditRole = (role) => {
    setRoleName(role.name);
    setRoleDescription(role.description || '');
    setEditingRoleId(role._id);
  };

  const handleDeleteRole = (roleId) => {
    Alert.alert(
      'Delete Role',
      'Are you sure you want to delete this role?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteRole(roleId),
        },
      ]
    );
  };

  const deleteRole = async (roleId) => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      await axios.delete(`${API_BASE_URL}/admin/roles/${roleId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      Alert.alert('Success', 'Role deleted successfully');
      fetchRoles();
    } catch (error) {
      console.error('Delete Role Error:', error.response?.data || error.message);
      Alert.alert('Error', 'Failed to delete role');
    } finally {
      setLoading(false);
    }
  };

  const renderRole = ({ item }) => (
    <Card style={styles.roleCard}>
      <Card.Content>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Title>{item.name}</Title>
            {item.description ? <Text>{item.description}</Text> : null}
          </View>
          <View style={{ flexDirection: 'row' }}>
            <IconButton icon="pencil" onPress={() => handleEditRole(item)} />
            <IconButton icon="delete" color="red" onPress={() => handleDeleteRole(item._id)} />
          </View>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.Content title="Manage Roles" />
      </Appbar.Header>

      <View style={styles.inputContainer}>
        <TextInput
          label="Role Name"
          value={roleName}
          onChangeText={setRoleName}
          mode="outlined"
          style={{ flex: 1, marginRight: 10 }}
        />
        <TextInput
          label="Description (optional)"
          value={roleDescription}
          onChangeText={setRoleDescription}
          mode="outlined"
          style={{ flex: 1, marginRight: 10 }}
        />
        <Button
          mode="contained"
          onPress={handleAddOrUpdateRole}
          loading={loading}
          disabled={loading}
          style={{ alignSelf: 'center' }}
        >
          {editingRoleId ? 'Update' : 'Add'}
        </Button>
      </View>

      {roles.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text>No roles found.</Text>
        </View>
      ) : (
        <FlatList
          data={roles}
          keyExtractor={(item) => item._id}
          renderItem={renderRole}
          contentContainerStyle={{ padding: 16 }}
        />
      )}
    </View>
  );
};

export default RoleScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  roleCard: {
    marginBottom: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
