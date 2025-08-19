// Screens/BlockScreen.js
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
import { API_BASE_URL } from "../config"; // ✅ config.js must export API_BASE_URL

const BlockScreen = () => {
  const [departments, setDepartments] = useState([]);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState("");
  const [programmes, setProgrammes] = useState([]);
  const [selectedProgrammeId, setSelectedProgrammeId] = useState("");
  const [blockName, setBlockName] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingDepartments, setLoadingDepartments] = useState(false);
  const [loadingProgrammes, setLoadingProgrammes] = useState(false);

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    if (selectedDepartmentId) {
      fetchProgrammes(selectedDepartmentId);
    } else {
      setProgrammes([]);
      setSelectedProgrammeId("");
    }
  }, [selectedDepartmentId]);

  const fetchDepartments = async () => {
    try {
      setLoadingDepartments(true);
      const token = await AsyncStorage.getItem("token");
      const res = await axios.get(`${API_BASE_URL}/admin/departments`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("Departments API Response:", res.data);

      // ✅ backend sends in res.data.data (same as ProgrammeScreen)
      const data = Array.isArray(res.data.data) ? res.data.data : [];
      setDepartments(data);
    } catch (err) {
      console.error("Fetch Departments Error:", err.response?.data || err.message);
      Alert.alert("Error", "Failed to load departments");
    } finally {
      setLoadingDepartments(false);
    }
  };

const fetchProgrammes = async (departmentId) => {
  try {
    setLoadingProgrammes(true);
    const token = await AsyncStorage.getItem("token");
    const res = await axios.get(
      `${API_BASE_URL}/admin/getprogramme?department=${departmentId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    console.log("Programmes API Response:", res.data);

    // ✅ Works for both {data: [...]} or just [...]
    const programmesData = Array.isArray(res.data)
      ? res.data
      : Array.isArray(res.data.data)
      ? res.data.data
      : [];

    setProgrammes(programmesData);
    setSelectedProgrammeId("");
  } catch (err) {
    console.error("Fetch Programmes Error:", err.response?.data || err.message);
    Alert.alert("Error", "Failed to load programmes");
  } finally {
    setLoadingProgrammes(false);
  }
};



  const handleAddBlock = async () => {
    if (!selectedDepartmentId || !selectedProgrammeId || !blockName) {
      Alert.alert("Error", "All fields are required");
      return;
    }

    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("token");

      await axios.post(
        `${API_BASE_URL}/admin/block`,
        {
          department: selectedDepartmentId, // ObjectId
          programme: selectedProgrammeId,   // ObjectId
          blockName,                        // string
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      Alert.alert("Success", "Block added successfully");
      setBlockName(""); // ✅ don’t reset department/programme for faster workflow
    } catch (error) {
      console.error("Add Block Error:", error.response?.data || error.message);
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
      <Text style={styles.heading}>Add Block</Text>

      {/* Department Picker */}
      <View style={styles.pickerContainer}>
        {loadingDepartments ? (
          <Text style={{ padding: 10 }}>Loading Departments...</Text>
        ) : (
          <Picker
            selectedValue={selectedDepartmentId}
            onValueChange={(itemValue) => setSelectedDepartmentId(itemValue)}
          >
            <Picker.Item label="Select Department" value="" />
            {departments.map((dept) => (
              <Picker.Item
                key={dept._id}
                label={dept.departmentName}
                value={dept._id}
              />
            ))}
          </Picker>
        )}
      </View>

      {/* Programme Picker */}
      <View style={styles.pickerContainer}>
        {loadingProgrammes ? (
          <Text style={{ padding: 10 }}>Loading Programmes...</Text>
        ) : (
          <Picker
            enabled={programmes.length > 0}
            selectedValue={selectedProgrammeId}
            onValueChange={(itemValue) => setSelectedProgrammeId(itemValue)}
          >
            <Picker.Item label="Select Programme" value="" />
            {programmes.map((prog) => (
              <Picker.Item
                key={prog._id}
                label={prog.programme}
                value={prog._id}
              />
            ))}
          </Picker>
        )}
      </View>

      {/* Show selected programme */}
      {selectedProgrammeId ? (
        <Text style={styles.selectedText}>
          Selected Programme:{" "}
          {programmes.find((p) => p._id === selectedProgrammeId)?.programme || ""}
        </Text>
      ) : null}

      {/* Block Name */}
      <TextInput
        label="Block Name"
        value={blockName}
        onChangeText={setBlockName}
        style={styles.input}
      />

      <Button
        mode="contained"
        onPress={handleAddBlock}
        loading={loading}
        disabled={loading}
        style={styles.button}
      >
        Add Block
      </Button>
    </KeyboardAvoidingView>
  );
};

export default BlockScreen;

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
  selectedText: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 12,
    color: "#333",
    textAlign: "center",
  },
});
