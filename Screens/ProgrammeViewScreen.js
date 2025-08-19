// Screens/ProgrammeViewScreen.js
import React, { useState, useEffect } from "react";
import { View, StyleSheet, Alert, FlatList } from "react-native";
import { Card, Title, Paragraph, Button } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

import { API_BASE_URL } from "../config";


const ProgrammeViewScreen = ({ navigation }) => {
  const [programmes, setProgrammes] = useState([]);

  useEffect(() => {
    fetchProgrammes();
  }, []);

  const fetchProgrammes = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const res = await axios.get(`${API_BASE_URL}/admin/getprogrammes`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProgrammes(res.data || []);
    } catch (err) {
      console.error("Fetch Programmes Error:", err.response?.data || err.message);
      Alert.alert("Error", "Failed to load programmes");
    }
  };

  const deleteProgramme = async (id) => {
    try {
      const token = await AsyncStorage.getItem("token");
      await axios.delete(`${API_BASE_URL}/admin/programme/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      Alert.alert("Deleted", "Programme deleted successfully");
      fetchProgrammes();
    } catch (err) {
      console.error("Delete Error:", err.response?.data || err.message);
      Alert.alert("Error", "Failed to delete programme");
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={programmes}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <Card.Content>
              <Title>{item.programme}</Title>
              <Paragraph>Short Name: {item.programmeShortName}</Paragraph>
              <Paragraph>Department: {item.department?.departmentName || "N/A"}</Paragraph>
            </Card.Content>
            <Card.Actions>
              <Button
                mode="contained"
                onPress={() => navigation.navigate("EditProgrammeScreen", { programme: item })}
              >
                Edit
              </Button>
              <Button
                mode="outlined"
                color="red"
                onPress={() =>
                  Alert.alert(
                    "Confirm Delete",
                    "Are you sure you want to delete this programme?",
                    [
                      { text: "Cancel", style: "cancel" },
                      { text: "Delete", onPress: () => deleteProgramme(item._id) }
                    ]
                  )
                }
              >
                Delete
              </Button>
            </Card.Actions>
          </Card>
        )}
      />
    </View>
  );
};

export default ProgrammeViewScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    paddingTop: 90,
    backgroundColor: "#fff",
  },
  card: {
    marginBottom: 10,
  },
});
