import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, Alert, ActivityIndicator } from 'react-native';
import { Appbar, Menu, Button, Card, Title } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';


import { API_BASE_URL } from "../config";


const SuperAdminScreen = ({ navigation }) => {
  const [menuVisible, setMenuVisible] = useState(false);

  // Dashboard state
  const [studentCount, setStudentCount] = useState(null);
  const [complaintCount, setComplaintCount] = useState(null);
  const [solvedCount, setSolvedCount] = useState(null);
  const [pendingCount, setPendingCount] = useState(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'Authentication token missing. Please login again.');
        navigation.replace('LoginScreen');
        return;
      }

      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      };

      // Fetch dashboard summary from consolidated endpoint
      const dashboardRes = await fetch(`${API_BASE_URL}/admin/students/count`, { headers });
      if (!dashboardRes.ok) throw new Error(`Dashboard fetch failed: ${dashboardRes.status}`);

      const dashboardData = await dashboardRes.json();
      console.log('Dashboard Data:', dashboardData);

      setStudentCount(dashboardData.studentsCount ?? 0);
      setComplaintCount(dashboardData.totalComplaints ?? 0);
      setSolvedCount(dashboardData.solvedComplaints ?? 0);
      setPendingCount(dashboardData.pendingComplaints ?? 0);

    } catch (error) {
      console.error('Dashboard fetch error:', error);
      Alert.alert('Error', 'Unable to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const openMenu = () => setMenuVisible(true);
  const closeMenu = () => setMenuVisible(false);

  const goToScreen = (screenName) => {
    closeMenu();
    navigation.navigate(screenName);
  };

  const handleLogout = async () => {
    closeMenu();
    Alert.alert(
      'Logout',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem('token');
            navigation.replace('LoginScreen');
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 10 }}>Loading dashboard data...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Appbar.Header>
        <Appbar.Content title="Super Admin" />
        <Menu
          visible={menuVisible}
          onDismiss={closeMenu}
          anchor={<Appbar.Action icon="menu" color="black" onPress={openMenu} />}
        >
          <Menu.Item onPress={() => goToScreen('DepartmentScreen')} title="Department Screen" />
          <Menu.Item onPress={() => goToScreen('ProgrammeScreen')} title="Programme Screen" />
          <Menu.Item onPress={() => goToScreen('BlockScreen')} title="Block Screen" />
          <Menu.Item onPress={() => goToScreen('RoomNumberScreen')} title="Room Number Screen" />
          <Menu.Item onPress={() => goToScreen('RoleScreen')} title="Role Screen" />
          <Menu.Item onPress={() => goToScreen('UserDetailScreen')} title="User Detail Screen" />
          <Menu.Item onPress={handleLogout} title="Logout" />
        </Menu>
      </Appbar.Header>

      <View style={styles.container}>
        <Button
          mode="contained"
          onPress={() => navigation.navigate('StudentRegisterScreen')}
          style={styles.button}
        >
          Go to Student Register
        </Button>

        <View style={styles.dashboard}>
          <Card style={styles.card}>
            <Card.Content>
              <Title>Total Students</Title>
              <Text style={styles.number}>{studentCount}</Text>
            </Card.Content>
          </Card>

          <Card style={styles.card}>
            <Card.Content>
              <Title>Complaints Registered</Title>
              <Text style={styles.number}>{complaintCount}</Text>
            </Card.Content>
          </Card>

          <Card style={styles.card}>
            <Card.Content>
              <Title>Complaints Solved</Title>
              <Text style={styles.number}>{solvedCount}</Text>
            </Card.Content>
          </Card>

          <Card style={styles.card}>
            <Card.Content>
              <Title>Pending Complaints</Title>
              <Text style={[styles.number, { color: 'red' }]}>{pendingCount}</Text>
            </Card.Content>
          </Card>
        </View>
      </View>
    </View>
  );
};

export default SuperAdminScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 16,
    alignItems: 'center',
  },
  button: {
    marginBottom: 20,
  },
  dashboard: {
    width: '100%',
    marginTop: 10,
  },
  card: {
    marginBottom: 10,
    padding: 10,
  },
  number: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 5,
  },
});
