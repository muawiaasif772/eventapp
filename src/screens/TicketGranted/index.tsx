import Button from '@/components/Button';
import EventHeader from '@/components/EventHeader';
import { Images } from '@/theme/Images';
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import AppSafeAreaView from "@/components/SafeAreaView";
import { navigate } from '@/utiles/navigationService';


const TicketGranted = () => {
  const { TicketCheckmark } = Images
  return (
    <AppSafeAreaView>
      <View style={styles.container}>
        <EventHeader title="Ticket Granted" />

        {/* <Text style={styles.title}>Ticket Granted</Text> */}
        <View style={styles.content}>
          <View style={styles.checkContainer}>
            <View >
              {/* <Icon name="checkmark" size={60} color="black" /> */}
              <TicketCheckmark width={123} height={123} />

            </View>
            <Text style={styles.subtitle}>The ticket has been granted</Text>
          </View>
          {/* <TouchableOpacity> */}
            <Button title="Scan Another" style={styles.button} onPress={() => { navigate("CameraScanner") }} />

          {/* </TouchableOpacity> */}
        </View>

      </View>
    </AppSafeAreaView>
  );
};

export default TicketGranted;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    // justifyContent: 'center',
    // alignItems: 'center',
    paddingVertical: 40,
    // paddingHorizontal: 20,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 40,paddingHorizontal: 20
  },
  checkContainer: {
    alignItems: 'center',
  },

  subtitle: {
    fontSize: 16,
    color: 'white',
    marginTop: 20,
  },
  button: {
    marginTop: 20,
    paddingHorizontal: 0,
  },
  buttonText: {
    color: 'black',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
