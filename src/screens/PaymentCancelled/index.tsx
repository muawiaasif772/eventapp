import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import Button from '@/components/Button';
import EventHeader from '@/components/EventHeader';
import { Images } from '@/theme/Images';

import AppSafeAreaView from "@/components/SafeAreaView";
import { goBack, navigate } from '@/utiles/navigationService';
import { useTranslation } from 'react-i18next';


const PaymentCancelled = () => {
  const {t} = useTranslation();
  const { PaymentCancel } = Images
  return (
    <AppSafeAreaView>
      <View style={styles.container}>
        <EventHeader title={t('paymentCancelled')} screenName='PaymentMethodScreen'/>
        <View style={styles.content}>
          <View style={styles.checkContainer}>
            <View >
              {/* <Icon name="checkmark" size={60} color="black" /> */}
              <PaymentCancel width={123} height={123} />

            </View>
            <Text style={styles.subtitle}>{t('paymentCancelledMessage')}</Text>
          </View>
            <Button title={t('tryAgain')} style={styles.button} onPress={()=>{ navigate("PaymentMethodScreen") }} />
        </View>

      </View>
    </AppSafeAreaView>
  );
};

export default PaymentCancelled;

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
