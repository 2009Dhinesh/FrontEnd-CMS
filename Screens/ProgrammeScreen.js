// Screens/ProgrammeScreen.js
import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { TextInput, Button, Text } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { Picker } from "@react-native-picker/picker";
import { useNavigation } from "@react-navigation/native"; // ✅ Import navigation

import { API_BASE_URL } from "../config";

const ProgrammeScreen = () => {
  const [departments, setDepartments] = useState([]);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState("");
  const [programme, setProgramme] = useState("");
  const [programmeShortName, setProgrammeShortName] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingDepartments, setLoadingDepartments] = useState(false);

  const navigation = useNavigation(); // ✅ use navigation hook

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoadingDepartments(true);
      const token = await AsyncStorage.getItem("token");
      const res = await axios.get(`${API_BASE_URL}/admin/departments`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("Departments API Response:", res.data);

      const data = Array.isArray(res.data.data) ? res.data.data : [];
      setDepartments(data);
    } catch (err) {
      console.error("Fetch Departments Error:", err.response?.data || err.message);
      Alert.alert("Error", "Failed to load departments");
    } finally {
      setLoadingDepartments(false);
    }
  };

  const handleAddProgramme = async () => {
    if (!selectedDepartmentId || !programme || !programmeShortName) {
      Alert.alert("Error", "All fields are required");
      return;
    }

    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("token");

      await axios.post(
        `${API_BASE_URL}/admin/programme`,
        {
          department: selectedDepartmentId,
          programme,
          programmeShortName,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      Alert.alert("Success", "Programme added successfully");

      // ✅ Navigate to ProgrammeViewScreen
      navigation.navigate("ProgrammeView");

      // Reset form
      setSelectedDepartmentId("");
      setProgramme("");
      setProgrammeShortName("");
    } catch (error) {
      console.error("Add Programme Error:", error.response?.data || error.message);
      Alert.alert(
        "Error",
        error.response?.data?.message || "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={styles.heading}>Add Programme</Text>

      <View style={styles.pickerContainer}>
        {loadingDepartments ? (
          <Text style={{ padding: 10 }}>Loading Departments...</Text>
        ) : (
          <Picker
            selectedValue={selectedDepartmentId}
            onValueChange={(itemValue) => setSelectedDepartmentId(itemValue)}
          >
            <Picker.Item label="Select Department" value="" />
            {departments.length > 0 &&
              departments.map((dept) => (
                <Picker.Item
                  key={dept._id}
                  label={dept.departmentName}
                  value={dept._id}
                />
              ))}
          </Picker>
        )}
      </View>

      <TextInput
        label="Programme"
        value={programme}
        onChangeText={setProgramme}
        style={styles.input}
      />

      <TextInput
        label="Programme Short Name"
        value={programmeShortName}
        onChangeText={setProgrammeShortName}
        style={styles.input}
      />

      <Button
        mode="contained"
        onPress={handleAddProgramme}
        loading={loading}
        disabled={loading}
        style={styles.button}
      >
        Add Programme
      </Button>

      {/* ✅ Extra Button to navigate manually */}
      <Button
        mode="outlined"
        onPress={() => navigation.navigate("ProgrammeViewScreen")}
        style={styles.button}
      >
        View Programmes
      </Button>
    </KeyboardAvoidingView>
  );
};

export default ProgrammeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
    paddingTop: 90,
  },
  heading: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    marginBottom: 12,
  },
  input: {
    marginBottom: 12,
  },
  button: {
    marginTop: 16,
  },
});
