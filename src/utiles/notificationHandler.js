export const navigateToPost = (navigate, notification, isDecode) => {
  if (notification?.item) {
    const stringItem = isDecode
      ? JSON.parse(decodeURIComponent(notification.item))
      : String(notification?.item);

    const jsonData = isDecode ? stringItem : JSON.parse(`${stringItem}`);
    navigate("MainStackScreen", {
      data: notification,
      screen: "VideoDetailReel",
      params: {
        item: jsonData,
        url: notification?.url,
      },
    });
  }
};

export const notificationRoutingHandler = (
  navigate,
  notification,
  isDecode = false
) => {
  switch (notification?.navigationId) {
    case "singlePost":
      return navigateToPost(navigate, notification, isDecode);

    default:
      return "";
  }
};
