import React, { useState } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { TextInput, Button, Text } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

import { API_BASE_URL } from "../config";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Validation Error", "Please fill all fields");
      return;
    }

    try {
      setLoading(true);

      const res = await axios.post(`${API_BASE_URL}/user/login`, {
        email: email.trim(),
        password: password.trim(),
      });

      console.log("Login response data:", res.data);

      const token = res.data.token;
      const roleName =
        res.data.role ||
        res.data.user?.role?.name || // if populated object
        res.data.user?.role; // if just string

      if (!token || !roleName) {
        Alert.alert("Login Failed", "Invalid response from server");
        return;
      }

      // Save token and role for later use
      await AsyncStorage.setItem("token", token);
      await AsyncStorage.setItem("role", roleName.toLowerCase());

      // Navigate based on role
      switch (roleName.toLowerCase()) {
        case "superadmin":
          navigation.reset({
            index: 0,
            routes: [{ name: "SuperAdminScreen" }],
          });
          break;
        case "student":
          navigation.reset({
            index: 0,
            routes: [{ name: "StudentDashboard" }],
          });
          break;
        case "staff":
          navigation.reset({
            index: 0,
            routes: [{ name: "StaffDashboard" }],
          });
          break;
        default:
          Alert.alert("Unknown Role", `Role "${roleName}" is not recognized`);
      }
    } catch (err) {
      console.error("Login error:", err.response?.data || err.message);
      Alert.alert(
        "Login Failed",
        err.response?.data?.message || "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>
      <TextInput
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        style={styles.input}
      />
      <TextInput
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={styles.input}
      />
      <Button
        mode="contained"
        onPress={handleLogin}
        loading={loading}
        disabled={loading}
        style={styles.button}
      >
        Login
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    marginBottom: 10,
  },
  button: {
    marginTop: 10,
  },
});
