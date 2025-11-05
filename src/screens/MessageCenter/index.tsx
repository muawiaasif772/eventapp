import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  PermissionsAndroid,
  Animated,
  Easing,
  Linking,
} from "react-native";
import RNFS from "react-native-fs";
import { SafeAreaView } from "react-native-safe-area-context";
import AudioRecorderPlayer from "react-native-audio-recorder-player";
import { pick, types } from "@react-native-documents/picker";
import { Images } from "@/theme/Images";
import FastImage from "react-native-fast-image";
import EventHeader from "@/components/EventHeader";
import layout from "@/theme/layout";
type Message = {
  id: string;
  type: "sent" | "received";
  text?: string;
  imageUrl?: string;
  audioUrl?: string;
  fileName?: string;
  fileUrl?: string;
  time?: string;
};

const audioRecorderPlayer = new AudioRecorderPlayer();

const requestAudioPermission = async (): Promise<boolean> => {
  if (Platform.OS === "android") {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      {
        title: "Microphone Permission",
        message: "App needs access to your microphone",
        buttonPositive: "OK",
      }
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  }
  return true;
};

const MessageCenter: React.FC = () => {
  const {
    ChatSender,
    Profile,
    Attachment,
    Mic,
    Read,
    UnRead,
    Sender,
    Play,
    Pause,
  } = Images;
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      type: "received",
      text: "Hello!",
      time: "9:34",
    },
    {
      id: "2",
      type: "received",
      text: "How can I help you?",
      time: "9:35",
    },
    {
      id: "3",
      type: "sent",
      text: "Hello!",
      time: "9:24",
    },
    {
      id: "4",
      type: "sent",
      text: "I am facing a problem with the ticket booking system. Can you please help me with that?",
      time: "9:30",
    },
  ]);

  const [input, setInput] = useState<string>("");
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [playbackProgress, setPlaybackProgress] = useState<{
    [id: string]: number;
  }>({});
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    flatListRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  useEffect(() => {
    let loopingAnimation: Animated.CompositeAnimation | undefined;

    if (isRecording) {
      loopingAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.1,
            duration: 500,
            useNativeDriver: true,
            easing: Easing.inOut(Easing.ease),
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
            easing: Easing.inOut(Easing.ease),
          }),
        ])
      );
      loopingAnimation.start();
    } else {
      scaleAnim.stopAnimation();
      scaleAnim.setValue(1);
    }

    return () => {
      loopingAnimation?.stop();
    };
  }, [isRecording]);

  const handleSend = () => {
    if (input.trim().length === 0) return;
    const newMessage: Message = {
      id: (messages.length + 1).toString(),
      type: "sent",
      text: input,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setMessages([...messages, newMessage]);
    setInput("");
  };

  const onStartRecord = async () => {
    const granted = await requestAudioPermission();
    if (!granted) return;
    const fileName = `audio_${Date.now()}.m4a`; // or .mp4
    const filePath = Platform.select({
      ios: `${RNFS.DocumentDirectoryPath}/${fileName}`,
      android: `${RNFS.ExternalCachesDirectoryPath}/${fileName}`,
    });

    await audioRecorderPlayer.startRecorder(filePath);
    audioRecorderPlayer.addRecordBackListener(() => {});
    setIsRecording(true);
  };

  const onStopRecord = async () => {
    const audioPath = await audioRecorderPlayer.stopRecorder();
    audioRecorderPlayer.removeRecordBackListener();
    setIsRecording(false);

    const newMessage: Message = {
      id: (messages.length + 1).toString(),
      type: "sent",
      audioUrl: audioPath,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setMessages([...messages, newMessage]);
  };

  const onPlayPausePress = async (item: Message) => {
    if (!item.audioUrl) return;
    if (playingId === item.id) {
      await audioRecorderPlayer.stopPlayer();
      audioRecorderPlayer.removePlayBackListener();
      setPlayingId(null);
    } else {
      // Stop current playback if another audio is playing
      if (playingId) {
        await audioRecorderPlayer.stopPlayer();
        audioRecorderPlayer.removePlayBackListener();
      }

      await audioRecorderPlayer.startPlayer(item.audioUrl);
      setPlayingId(item.id);
      audioRecorderPlayer.addPlayBackListener((e) => {
        const progress = e.duration ? e.currentPosition / e.duration : 0;
        setPlaybackProgress((prev) => ({
          ...prev,
          [item.id]: progress,
        }));

        if (e.currentPosition >= e.duration) {
          audioRecorderPlayer.stopPlayer();
          audioRecorderPlayer.removePlayBackListener();
          setPlayingId(null);
          setPlaybackProgress((prev) => ({ ...prev, [item.id]: 0 }));
        }
      });
    }
  };
  // file request permisson

  const requestStoragePermission = async (): Promise<boolean> => {
    if (Platform.OS === "android") {
      if (Platform.Version >= 33) {
        const granted = await PermissionsAndroid.requestMultiple([
          // PermissionsAndroid.PERMISSIONS.READ_MEDIA_AUDIO,
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
          // PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
        ]);
        return Object.values(granted).every(
          (status) => status === PermissionsAndroid.RESULTS.GRANTED
        );
      } else {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      }
    }
    return true;
  };

  const pickDocument = async () => {
    const hasPermission = await requestStoragePermission();

    if (!hasPermission) {
      return;
    }
    try {
      const result = await pick({
        allowMultiSelection: false,
        type: [types.allFiles],
      });

      if (result && result.length > 0) {
        const file = result[0];

        const newMessage: Message = {
          id: (messages.length + 1).toString(),
          type: "sent",
          imageUrl: file.uri,
          fileUrl: file.uri,
          fileName: file.name,
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        };

        setMessages((prev) => [...prev, newMessage]);
      }
    } catch (error) {
      if (error === "DOCUMENT_PICKER_CANCELED") {
      }
    }
  };
  const renderItem = ({ item, index }: { item: Message; index: number }) => {
    const isSent = item.type === "sent";
    const previous = messages[index - 1];
    const next = messages[index + 1];
    const isFirstOfGroup = !previous || previous.type !== item.type;
    const isLastOfGroup = !next || next.type !== item.type;
    const maxInlineLength = 20;
    const isSingleLine = (item.text || "").length < maxInlineLength;

    const getReceiverBubbleStyle = () => {
      if (isFirstOfGroup && isLastOfGroup) {
        return {
          borderTopLeftRadius: 12,
          borderTopRightRadius: 12,
          borderBottomLeftRadius: 12,
          borderBottomRightRadius: 12,
        };
      } else if (isFirstOfGroup) {
        return {
          borderTopLeftRadius: 12,
          borderTopRightRadius: 12,
          borderBottomRightRadius: 12,
        };
      } else if (isLastOfGroup) {
        return {
          borderBottomLeftRadius: 12,
          borderBottomRightRadius: 12,
          borderTopRightRadius: 12,
        };
      } else {
        return {
          borderTopRightRadius: 12,
          borderBottomRightRadius: 12,
        };
      }
    };

    const renderContent = () => {
      const isImageFile = item.fileName?.match(/\.(jpg|jpeg|png|gif|bmp)$/i);
      if (isImageFile && item.fileUrl) {
        return (
          <FastImage
            source={{ uri: item.fileUrl }}
            style={{
              width: 100,
              height: 100,
              borderRadius: 12,
            }}
            resizeMode="cover"
          />
        );
      }

      if (item.audioUrl) {
        return (
          <TouchableOpacity onPress={() => onPlayPausePress(item)}>
            <FastImage
              source={playingId === item.id ? Pause : Play}
              style={{ width: 16, height: 16 }}
            />
          </TouchableOpacity>
        );
      }
      if (item.fileName && item.fileUrl) {
        return (
          <TouchableOpacity onPress={() => Linking.openURL(item.fileUrl!)}>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <Attachment />
              <Text style={{ color: "#fff", textDecorationLine: "underline" }}>
                {item.fileName}
              </Text>
            </View>
          </TouchableOpacity>
        );
      }
      return (
        <Text
          style={[
            styles.messageText,
            isSent ? styles.sentText : styles.receivedText,
          ]}
        >
          {item.text}
        </Text>
      );
    };

    return (
      <View
        style={[
          styles.messageRow,
          isSent
            ? { justifyContent: "flex-end" }
            : { justifyContent: "flex-start" },
          isFirstOfGroup && { marginTop: 48 },
        ]}
      >
        {!isSent ? (
          <View style={styles.receivedRow}>
            {isFirstOfGroup ? (
              <View style={styles.avatar}>
                <Profile height={50} width={50} />
              </View>
            ) : (
              <View style={styles.avatarPlaceholder} />
            )}
            <View
              style={[
                styles.bubble,
                styles.receivedBubble,
                getReceiverBubbleStyle(),
              ]}
            >
              <View
                style={{
                  flexDirection: isSingleLine ? "row" : "column",
                  alignItems: "flex-end",
                  gap: isSingleLine ? 12 : 2,
                }}
              >
                {renderContent()}
                <View
                  style={[isSingleLine ? styles.inlineMeta : styles.blockMeta]}
                >
                  <Text style={isSent ? styles.sentTime : styles.receivedTime}>
                    {item.time}
                  </Text>
                  <Read />
                </View>
              </View>
            </View>
          </View>
        ) : (
          <View style={[styles.bubble, styles.sentBubble]}>
            <View
              style={{
                flexDirection: isSingleLine ? "row" : "column",
                alignItems: "flex-end",
                gap: isSingleLine ? 12 : 2,
              }}
            >
              {renderContent()}
              <View
                style={[isSingleLine ? styles.inlineMeta : styles.blockMeta]}
              >
                <Text style={isSent ? styles.sentTime : styles.receivedTime}>
                  {item.time}
                </Text>
                <Read />
              </View>
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={layout.flex_1}>
      <KeyboardAvoidingView
        style={styles.background}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <EventHeader title="Help Center" />
        <View style={styles.container}>
          {/* <View style={styles.dateTag}>
          <Text style={styles.dateText}>Today</Text>
        </View> */}

          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
          />
          <View style={styles.inputWrapper}>
            <View style={styles.inputBar}>
              <TextInput
                placeholder="Type your message"
                placeholderTextColor="#aaa"
                style={styles.input}
                value={input}
                onChangeText={setInput}
              />
              <TouchableOpacity onPress={pickDocument}>
                <Attachment />
              </TouchableOpacity>
            </View>
            <View>
              {input.trim().length === 0 ? (
                <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                  <TouchableOpacity
                    onPress={isRecording ? onStopRecord : onStartRecord}
                  >
                    <FastImage source={ChatSender} style={styles.micBackground}>
                      <View style={styles.micIconWrapper}>
                        <Mic />
                      </View>
                    </FastImage>
                  </TouchableOpacity>
                </Animated.View>
              ) : (
                <TouchableOpacity onPress={handleSend}>
                  <FastImage source={ChatSender} style={styles.micBackground}>
                    <View style={styles.micIconWrapper}>
                      <Sender height={25} width={25} />
                    </View>
                  </FastImage>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
const styles = StyleSheet.create({
  background: {
    height: "100%",
    backgroundColor: "#131313",
  },
  container: {
    flex: 1,
    // borderTopWidth: 1,
    // borderColor: "#B3B3B326",
    marginHorizontal: 24,
    // marginTop: 34,
  },
  dateTag: {
    alignSelf: "center",
    marginTop: 21,
  },
  dateText: {
    backgroundColor: "#FFFFFF1A",
    color: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    fontSize: 14,
    fontWeight: "400",
    letterSpacing: -0.3,
  },
  messageRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginVertical: 5,
  },
  receivedRow: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 50,
    marginRight: 6,
    alignItems: "center",
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    marginRight: 20,
  },
  receivedTime: {
    color: "#7D848D",
    fontSize: 14,
    fontWeight: "400",
    marginRight: 2,
  },
  sentTime: {
    color: "#000",
    fontSize: 14,
    fontWeight: "400",
    marginRight: 2,
  },
  bubble: {
    paddingLeft: 16,
    paddingRight: 16,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  sentBubble: {
    backgroundColor: "#FFBF00",
    marginLeft: 64,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 12,
  },
  receivedBubble: {
    backgroundColor: "#FFFFFF1A",
  },
  messageText: {
    fontSize: 14,
    fontWeight: "400",
  },
  sentText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "400",
  },
  receivedText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "400",
  },
  inlineMeta: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 6,
    gap: 4,
  },
  blockMeta: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: 4,
  },
  time: {
    color: "#666",
  },
  inputWrapper: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 14,
    marginBottom: 15,
  },
  inputBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF26",
    borderRadius: 18.84,
    paddingHorizontal: 16,
    paddingVertical: 6,
    // marginBottom: 10,
  },
  input: {
    flex: 1,
    color: "#fff",
    fontSize: 18,
    fontWeight: "500",
    letterSpacing: 0.35,
  },
  micWrapper: {
    // justifyContent: "center",
    // alignItems: "center",
  },

  micBackground: {
    // position: "absolute",
    width: 56,
    height: 56,
  },

  micIconWrapper: {
    justifyContent: "center",
    alignItems: "center",
    width: 56,
    height: 56,
  },

  micIcon: {
    width: 24,
    height: 24,
    bottom: 28,
  },
  sendWrapper: {
    justifyContent: "center",
    alignItems: "center",
    width: 56,
    height: 56,
  },
  sendIcon: {
    width: 24,
    height: 24,
    bottom: 28,
  },
});

export default MessageCenter;
