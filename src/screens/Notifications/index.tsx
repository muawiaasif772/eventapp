import React, { useCallback, useEffect, useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  StyleSheet,
  Text,
  View,
  Pressable,
  RefreshControl,
} from "react-native";
import { useNotificationQuery } from "@/api/notifications/useNotificationQuery";
import DataStatusIndicator from "@/components/DataStatusIndicator";
import EventHeader from "@/components/EventHeader";
import moment from "moment";

import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const Notifications = () => {
  const [refreshing, setRefreshing] = useState(false);
  const {
    getNotifications,
    isLoadingNotifications,
    notificationsData,
    readAllNotification,
    isReadAllNotification,
    readAllNotificationData,
  } = useNotificationQuery({});

  useEffect(() => {
    getNotifications();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    getNotifications();
    setRefreshing(false);
  }, []);

  // Define menu options for notifications
  const menuOptions = [
    {
      id: "readAll",
      title: "Mark All Read",
    },
  ];

  const handleMenuSelect = (action: any) => {
    readAllNotification();
  };

  const renderItem = ({ item }) => (
    <View style={styles.notificationItem}>
      <Image
        style={styles.image}
        source={{
          uri:
            item?.imgUrl ||
            "https://yavuzceliker.github.io/sample-images/image-1.jpg",
        }}
      />
      <View style={styles.contentContainer}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{item?.title || "No Title"}</Text>
          <Text style={styles.time}>
            {moment(item?.createdAt).format("hh:mm A") || "12:00 AM"}
          </Text>
        </View>
        <Text style={styles.description}>
          {item?.message || "No message available."}
        </Text>
      </View>
    </View>
  );
  const areAllNotificationsRead = (notifications: any) => {
    if (notifications?.length > 0) {
      return notifications?.every(notification => notification.isRead === false);
    }
   return false

  }
  return (
    <SafeAreaView style={styles.background}>
      <EventHeader
        title="Notification"
        menuOptions={menuOptions}
        onMenuSelect={handleMenuSelect}
        isMenue={areAllNotificationsRead(notificationsData)}
      />
      <DataStatusIndicator
        isLoading={isLoadingNotifications}
        data={notificationsData}
        renderContent={() => (
          <FlatList
            data={notificationsData || []}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            renderItem={renderItem}
            keyExtractor={(item, index) =>
              item?.id?.toString() || index.toString()
            }
            contentContainerStyle={{ padding: 16 }}
            ListEmptyComponent={
              !isLoadingNotifications ? (
                <Text style={styles.emptyText}>
                  No notifications available.
                </Text>
              ) : null
            }
          />
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  background: {
    backgroundColor: "#131313",
    flex: 1,
  },
  notificationItem: {
    flexDirection: "row",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    alignItems: "flex-start",
    justifyContent: "space-between",
    // backgroundColor: "#1c1c1c",
  },
  image: {
    width: 50,
    height: 50,
    borderRadius: 50,
    marginRight: 15,
  },
  contentContainer: {
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  title: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
    letterSpacing: -0.3,
    flex: 1,
    marginRight: 10,
  },
  description: {
    color: "#B7B7B7",
    fontSize: 14,
    fontWeight: "500",
    letterSpacing: -0.3,
    // width: "100%", // This ensures full width
  },
  time: {
    color: "#FFFFFF",
    fontSize: 12,
    letterSpacing: -0.3,
  },
  emptyText: {
    color: "#888",
    textAlign: "center",
    marginTop: 50,
    fontSize: 16,
  },
});

export default Notifications;
