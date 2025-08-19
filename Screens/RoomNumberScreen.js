// Screens/RoomNumberScreen.js
import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Text,
} from "react-native";
import { TextInput, Button } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { Picker } from "@react-native-picker/picker";
import { API_BASE_URL } from "../config";

const RoomNumberScreen = () => {
  const [departments, setDepartments] = useState([]);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState("");
  const [loadingDepartments, setLoadingDepartments] = useState(false);

  const [programmes, setProgrammes] = useState([]);
  const [selectedProgrammeId, setSelectedProgrammeId] = useState("");
  const [loadingProgrammes, setLoadingProgrammes] = useState(false);

  const [blocks, setBlocks] = useState([]);
  const [selectedBlockId, setSelectedBlockId] = useState("");
  const [loadingBlocks, setLoadingBlocks] = useState(false);

  const [roomNumber, setRoomNumber] = useState("");
  const [loading, setLoading] = useState(false);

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
    setBlocks([]);
    setSelectedBlockId("");
  }, [selectedDepartmentId]);

  useEffect(() => {
    if (selectedProgrammeId) {
      fetchBlocks(selectedProgrammeId);
    } else {
      setBlocks([]);
      setSelectedBlockId("");
    }
  }, [selectedProgrammeId]);

  // ✅ Fetch Departments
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

  // ✅ Fetch Programmes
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

    // ✅ Works for both {data: [...]} or plain array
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


  // ✅ Fetch Blocks
const fetchBlocks = async (programmeId) => {
  if (!selectedDepartmentId) return;
  try {
    setLoadingBlocks(true);
    const token = await AsyncStorage.getItem("token");
    const res = await axios.get(`${API_BASE_URL}/admin/blocks`, {
      headers: { Authorization: `Bearer ${token}` },
      params: {
        department: selectedDepartmentId,
        programme: programmeId,
      },
    });

    console.log("Blocks API Response:", res.data);

    // ✅ Works for both {data: [...]} or plain array
    const blocksData = Array.isArray(res.data)
      ? res.data
      : Array.isArray(res.data.data)
      ? res.data.data
      : [];

    setBlocks(blocksData);
    setSelectedBlockId("");
  } catch (err) {
    console.error("Fetch Blocks Error:", err.response?.data || err.message);
    Alert.alert("Error", "Failed to load blocks");
  } finally {
    setLoadingBlocks(false);
  }
};


  const handleAddRoomNumber = async () => {
    if (!selectedDepartmentId || !selectedProgrammeId || !selectedBlockId || !roomNumber) {
      Alert.alert("Error", "All fields are required");
      return;
    }

    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("token");
      await axios.post(
        `${API_BASE_URL}/admin/roomnumber`,
        {
          department: selectedDepartmentId,
          programme: selectedProgrammeId,
          block: selectedBlockId,
          roomNumber,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      Alert.alert("Success", "Room number added successfully");
      setSelectedDepartmentId("");
      setProgrammes([]);
      setSelectedProgrammeId("");
      setBlocks([]);
      setSelectedBlockId("");
      setRoomNumber("");
    } catch (error) {
      console.error("Add Room Number Error:", error.response?.data || error.message);
      Alert.alert("Error", error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={styles.heading}>Add Room Number</Text>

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
                label={prog.programme || prog.programmeName}
                value={prog._id}
              />
            ))}
          </Picker>
        )}
      </View>

      {/* Block Picker */}
      <View style={styles.pickerContainer}>
        {loadingBlocks ? (
          <Text style={{ padding: 10 }}>Loading Blocks...</Text>
        ) : (
          <Picker
            enabled={blocks.length > 0}
            selectedValue={selectedBlockId}
            onValueChange={(itemValue) => setSelectedBlockId(itemValue)}
          >
            <Picker.Item label="Select Block" value="" />
            {blocks.map((block) => (
              <Picker.Item
                key={block._id}
                label={block.blockName}
                value={block._id}
              />
            ))}
          </Picker>
        )}
      </View>

      {/* Room Number Input */}
      <TextInput
        label="Room Number"
        value={roomNumber}
        onChangeText={setRoomNumber}
        style={styles.input}
      />

      <Button
        mode="contained"
        onPress={handleAddRoomNumber}
        loading={loading}
        disabled={loading}
        style={styles.button}
      >
        Add Room Number
      </Button>
    </KeyboardAvoidingView>
  );
};

export default RoomNumberScreen;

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
