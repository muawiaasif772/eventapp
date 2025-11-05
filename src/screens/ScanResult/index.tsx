import EventHeader from "@/components/EventHeader";
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ScanResult = () => {
  return (
    <SafeAreaView style={styles.container}>
      <EventHeader title="Ticket"
        isMenue={true} />
      <ScrollView>
        <View style={styles.ticket}>
          <Image
            source={{
              uri: "https://yavuzceliker.github.io/sample-images/image-1.jpg",
            }}
            style={styles.ticketImage}
          />
          <View style={styles.ticketInfo}>
            <Text style={styles.title}>Designers Meetup 2025</Text>
            <Text style={styles.subTitle}>Economy</Text>
            <View style={styles.borderone} />

            <View style={styles.ticketcontent}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Date</Text>
                <Text numberOfLines={1} style={styles.value}>
                  14 February, 2025
                </Text>
                <Text style={styles.label}>Venue</Text>
                <Text numberOfLines={1} style={styles.value}>
                  Mirpur Stadium
                </Text>
              </View>

              <View style={{ flex: 1, paddingLeft: 40 }}>
                <Text style={styles.label}>Time</Text>
                <Text numberOfLines={1} style={styles.value}>
                  12.00 PM
                </Text>
                <Text style={styles.label}>Seat</Text>
                <Text style={styles.value}>05</Text>
              </View>
            </View>
            <View style={styles.dashWrapper}>
              <View style={styles.boxleft}></View>
              <View style={styles.boxright}></View>
              <View style={styles.bordertwo}></View>
            </View>
            <View style={styles.qrContainer}>
              <Image
                source={{
                  uri: "https://play-lh.googleusercontent.com/lomBq_jOClZ5skh0ELcMx4HMHAMW802kp9Z02_A84JevajkqD87P48--is1rEVPfzGVf",
                }}
                style={{ width: 89, height: 99 }}
              />
            </View>
          </View>
        </View>
      </ScrollView>
      <TouchableOpacity style={styles.downloadButton}>
        <Text style={styles.downloadText}>Pass</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.cancelButton}>
        <Text style={styles.cancelText}>Canacel</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    height: "100%",
    backgroundColor: "#131313",
  },

  ticket: {
    backgroundColor: "#171717",
    borderRadius: 16,
    padding: 18,
    marginHorizontal: 30,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FFBF00",
    marginVertical: 5,
    position: "relative",
  },

  ticketImage: {
    width: 163,
    height: 195,
    borderRadius: 12,
    marginBottom: 20,
  },

  ticketInfo: {
    position: "relative",
    width: "100%",
    marginVertical: 10,
    backgroundColor: "#232323",
    borderRadius: 12,
  },

  title: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
    paddingTop: 16,
    paddingLeft: 18,
    letterSpacing: -0.3,
  },

  subTitle: {
    color: "#FFD700",
    fontWeight: "700",
    fontSize: 16,
    paddingHorizontal: 18,
    paddingTop: 8,
    letterSpacing: -0.3,
  },

  ticketcontent: {
    flexDirection: "row",
    marginHorizontal: 20,
    alignItems: "center",
    justifyContent: "space-between",
    flex: 1,
    marginTop: 7,
    marginBottom: 24,
  },

  borderone: {
    borderBottomWidth: 2.2,
    paddingVertical: 8,
    marginHorizontal: 18,
    borderStyle: "dashed",
    borderColor: "#FFFFFF4D",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
    paddingHorizontal: 12,
  },

  label: {
    color: "#8E8E8E",
    fontSize: 14,
    paddingTop: 20,
    fontWeight: "500",
    paddingBottom: 5,
    letterSpacing: -0.3,
  },

  value: {
    color: "#fff",
    fontWeight: "500",
    fontSize: 14,
    letterSpacing: -0.3,
  },

  dashWrapper: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 12,
    marginTop: 20,
  },

  bordertwo: {
    borderBottomWidth: 2.2,
    borderStyle: "dashed",
    borderColor: "#FFFFFF4D",
    width: "85%",
  },

  boxleft: {
    position: "absolute",
    width: 35,
    height: 58.22,
    backgroundColor: "#171717",
    borderTopRightRadius: 50,
    borderBottomRightRadius: 50,
    left: -20,
  },

  boxright: {
    position: "absolute",
    width: 35,
    height: 58.22,
    backgroundColor: "#171717",
    borderTopLeftRadius: 50,
    borderBottomLeftRadius: 50,
    right: -20,
  },

  qrContainer: {
    marginTop: 35,
    marginBottom: 30,
    alignItems: "center",
  },

  downloadButton: {
    marginVertical: 10,
    backgroundColor: "#FFBF00",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginHorizontal: 20,
  },
  cancelButton: {
    marginVertical: 10,
    // backgroundColor: "#FFBF00",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginHorizontal: 20,
  },

  downloadText: {
    fontWeight: "700",
    fontSize: 20,
    color: "black",
  },
  cancelText: {
    fontWeight: "700",
    fontSize: 20,
    color: "white",
  },
});

export default ScanResult;
