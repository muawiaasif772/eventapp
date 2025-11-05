import { Images } from "@/theme/Images";
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { SvgProps } from "react-native-svg";

interface ProfileMenuItemProps {
  label: string;
  onPress?: () => void;
  Icon: React.FC<SvgProps>;
  isDelete?: boolean;
}

export const ProfileMenuItem: React.FC<ProfileMenuItemProps> = ({
  label,
  Icon,
  onPress,
  isDelete,
}) => {
  const { RightArrow } = Images;
  return (
    <TouchableOpacity style={styles.item} onPress={onPress}>
      <Icon height={21} width={21} />
      <Text style={[styles.label, isDelete && styles.delete]}>{label}</Text>
      <View style={styles.rightarrow}>
        <RightArrow />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    marginHorizontal: 20,
  },
  icon: {
    marginRight: 12,
  },
  label: {
    color: "#B3B3B3",
    fontSize: 18,
    marginLeft: 12,
    fontWeight: "400",
  },
  delete: {
    color: "#FF3B30",
    fontSize: 18,
    marginLeft: 12,
    fontWeight: "400",
  },
  rightarrow: {
    marginLeft: "auto",
  },
});
