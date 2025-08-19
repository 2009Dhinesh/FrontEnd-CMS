// Screens/DepartmentViewScreen.js
import React, { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { Card, Text, Button, IconButton, Dialog, Portal, TextInput, Appbar } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

import { API_BASE_URL } from "../config";


const DepartmentViewScreen = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit dialog state
  const [editVisible, setEditVisible] = useState(false);
  const [selectedDept, setSelectedDept] = useState(null);
  const [editName, setEditName] = useState('');
  const [editShort, setEditShort] = useState('');

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Auth Error', 'Please log in again.');
        return;
      }

      const res = await axios.get(`${API_BASE_URL}/admin/departments`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setDepartments(res.data.data || []);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch departments.');
    } finally {
      setLoading(false);
    }
  };

  const openEditDialog = (dept) => {
    setSelectedDept(dept);
    setEditName(dept.departmentName);
    setEditShort(dept.shortName);
    setEditVisible(true);
  };

  const closeEditDialog = () => {
    setEditVisible(false);
    setSelectedDept(null);
  };

  const handleUpdateDepartment = async () => {
    if (!editName.trim() || !editShort.trim()) {
      Alert.alert('Validation', 'Department name and short name are required');
      return;
    }

    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      await axios.put(
        `${API_BASE_URL}/admin/departments/${selectedDept._id}`,
        { departmentName: editName.trim(), shortName: editShort.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert('✅ Success', 'Department updated successfully');

      // Update locally
      setDepartments(prev =>
        prev.map(d =>
          d._id === selectedDept._id
            ? { ...d, departmentName: editName, shortName: editShort }
            : d
        )
      );

      closeEditDialog();
    } catch (error) {
      Alert.alert('❌ Error', 'Failed to update department');
    } finally {
      setLoading(false);
    }
  };

  const deleteDepartment = async (id) => {
    Alert.alert(
      "Delete Department",
      "Are you sure you want to delete this department?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('token');
              await axios.delete(`${API_BASE_URL}/admin/departments/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
              });
              Alert.alert("Deleted", "Department deleted successfully");
              setDepartments(prev => prev.filter(d => d._id !== id));
            } catch (error) {
              Alert.alert("Error", "Failed to delete department");
            }
          }
        }
      ]
    );
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const renderDepartment = ({ item }) => (
    <Card style={styles.card}>
      <Card.Title
        title={item.departmentName}
        subtitle={`Short: ${item.shortName}`}
        right={() => (
          <>
            <IconButton icon="pencil" onPress={() => openEditDialog(item)} />
            <IconButton icon="delete" color="red" onPress={() => deleteDepartment(item._id)} />
          </>
        )}
      />
    </Card>
  );

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.Content title="Departments" />
        <Appbar.Action icon="refresh" onPress={fetchDepartments} />
      </Appbar.Header>

      {loading ? (
        <ActivityIndicator size="large" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={departments}
          keyExtractor={(item) => item._id}
          renderItem={renderDepartment}
          contentContainerStyle={{ padding: 10 }}
        />
      )}

      <Portal>
        <Dialog visible={editVisible} onDismiss={closeEditDialog}>
          <Dialog.Title>Edit Department</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Department Name"
              value={editName}
              onChangeText={setEditName}
              mode="outlined"
              style={styles.input}
            />
            <TextInput
              label="Short Name"
              value={editShort}
              onChangeText={setEditShort}
              mode="outlined"
              style={styles.input}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={closeEditDialog}>Cancel</Button>
            <Button onPress={handleUpdateDepartment} loading={loading} disabled={loading}>
              Save
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
};

export default DepartmentViewScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  card: { marginBottom: 10 },
  input: { marginBottom: 12 },
});
