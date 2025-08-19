import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider as PaperProvider } from 'react-native-paper';

// Screens
import LoginScreen from './Screens/LoginScreen';
import SuperAdminScreen from './Screens/SuperAdminScreen';
import StudentRegisterScreen from './Screens/StudentRegisterScreen';
import DepartmentScreen from './Screens/DepartmentScreen';
import DepartmentViewScreen from './Screens/DepartmentViewScreen';
import ProgrammeScreen from './Screens/ProgrammeScreen';
import ForgotPasswordScreen from './Screens/ForgotPasswordScreen';
import BlockScreen from './Screens/BlockScreen';
import RoomNumberScreen from './Screens/RoomNumberScreen';
import RoleScreen from './Screens/RoleScreen';
import UserScreen from './Screens/UserScreen';
import UserDetailScreen from './Screens/UserDetailScreen';
import ProgrammeViewScreen from './Screens/ProgrammeViewScreen'

const StudentDashboard = () => <Text>Student Dashboard</Text>;
const StaffDashboard = () => <Text>Staff Dashboard</Text>;

const Stack = createStackNavigator();

export default function App() {
  return (
    <PaperProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {/* Auth */}
          <Stack.Screen name="LoginScreen" component={LoginScreen} />
          <Stack.Screen name="ForgotPasswordScreen" component={ForgotPasswordScreen} />

          {/* Dashboards */}
          <Stack.Screen name="SuperAdminScreen" component={SuperAdminScreen} />
          <Stack.Screen name="StudentDashboard" component={StudentDashboard} />
          <Stack.Screen name="StaffDashboard" component={StaffDashboard} />

          {/* Master Data */}
          <Stack.Screen name="DepartmentScreen" component={DepartmentScreen} />
          <Stack.Screen name="DepartmentViewScreen" component={DepartmentViewScreen} />
          <Stack.Screen name="ProgrammeViewScreen" component={ProgrammeViewScreen} />
          <Stack.Screen name="ProgrammeScreen" component={ProgrammeScreen} />
          <Stack.Screen name="BlockScreen" component={BlockScreen} />
          <Stack.Screen name="RoomNumberScreen" component={RoomNumberScreen} />
          <Stack.Screen name="RoleScreen" component={RoleScreen} />


          {/* Users */}
          <Stack.Screen name="UserScreen" component={UserScreen} />
          <Stack.Screen name="UserDetailScreen" component={UserDetailScreen} />

          {/* Registration */}
          <Stack.Screen name="StudentRegisterScreen" component={StudentRegisterScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}
