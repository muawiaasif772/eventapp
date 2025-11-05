import React from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";

const { width } = Dimensions.get("window");

const TicketReceipt = () => {
  return (
    <View style={styles.container}>
      {/* Ticket Body */}
      <View style={styles.ticket}>
        {/* Ticket Content */}
        <Text style={styles.title}>🎟️ Your Ticket</Text>
        <Text style={styles.details}>Date: April 10, 2025</Text>
        <Text style={styles.details}>Event: React Native Conf</Text>
        <Text style={styles.details}>Seat: A23</Text>
        <Text style={styles.details}>Price: $99.00</Text>
      </View>

      {/* Left Circle Cutout */}
      <View style={[styles.cutout, styles.leftCutout]} />
      {/* Right Circle Cutout */}
      <View style={[styles.cutout, styles.rightCutout]} />
    </View>
  );
};

export default TicketReceipt;

const CIRCLE_SIZE = 60;

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginTop: 50,
    backgroundColor: "#131313",
  },
  ticket: {
    width: width * 0.9,
    backgroundColor: "#222",
    borderRadius: 20,
    padding: 20,
    position: "relative",
  },
  title: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
  },
  details: {
    color: "#ccc",
    fontSize: 16,
    marginBottom: 5,
  },
  cutout: {
    position: "absolute",
    backgroundColor: "#131313",
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    zIndex: 10,
  },
  leftCutout: {
    top: "50%",
    left: -CIRCLE_SIZE / 5,
    transform: [{ translateY: -CIRCLE_SIZE / 2 }],
  },
  rightCutout: {
    top: "50%",
    right: -CIRCLE_SIZE / 5,
    transform: [{ translateY: -CIRCLE_SIZE / 2 }],
  },
});
