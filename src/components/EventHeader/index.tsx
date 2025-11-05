import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import {
  Menu,
  MenuOptions,
  MenuOption,
  MenuTrigger,
} from 'react-native-popup-menu';
import { Images } from "@/theme/Images";
import { useTheme } from "@/theme";
import { navigateAndReset, replace } from "@/utiles/navigationService";

interface MenuOptionProps {
  id: string;
  title: string;
  textStyle?: object;
}

interface HeaderProps {
  title: string;
  showBackButton?: boolean;
  screenName?: string;
  isSearch?: Boolean;
  isMenue?: Boolean;
  onMenuSelect?: (action: any) => void;
  menuOptions?: MenuOptionProps[];
  isMenu?: boolean,
  isResetScreen?: boolean
}

const EventHeader: React.FC<HeaderProps> = ({
  title,
  showBackButton = true,
  screenName,
  isSearch,
  isMenue = false,
  onMenuSelect,
  isResetScreen = false,
  menuOptions = [], // Default `to empty array
}) => {
  const navigation = useNavigation();
  const { layout, gutters } = useTheme();

  const { LeftArrow, EventSearch, Dots } = Images;


  return (
    <View style={styles.headerContainer}>
      {showBackButton ? (
        <View style={styles.backButton}>
          <TouchableOpacity
            onPress={() => {
              if (isResetScreen) {
                navigateAndReset([{name:"TabNavigation", params: { screen:"Cart" }}],0);
              } else {
                if (navigation.canGoBack()) {
                  navigation.goBack();
                } else {
                  if (screenName) {
                    navigation.navigate(screenName);
                  }
                }
              }

            }}
            style={styles.backStyle}
          >
            <LeftArrow height={20.43} width={12} />
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.placeholder} />
      )}
      <View style={[styles.headerTitleContainer]}>
        <Text style={styles.headerTitle}>{title}</Text>
      </View>
      <View style={[layout.flex_1, layout.row, layout.justifyEnd]}>
        {isSearch && (
          <TouchableOpacity>
            <EventSearch />
          </TouchableOpacity>
        )}
        {isMenue && menuOptions?.length > 0 && (
          <Menu>
            <MenuTrigger>
              <View style={[gutters.marginLeft_26]}>
                <Dots />
              </View>
            </MenuTrigger>
            <MenuOptions customStyles={menuOptionsStyles}>
              {menuOptions?.map((option) => (
                <MenuOption
                  key={option.id}
                  onSelect={() => onMenuSelect && onMenuSelect(option)}
                >
                  <Text style={[styles.menuOptionText, option.textStyle]}>
                    {option.title}
                  </Text>
                </MenuOption>
              ))}
            </MenuOptions>
          </Menu>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerTitleContainer: {
    flex: 2,
  },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 10,
    justifyContent: "space-between",
    marginTop: Platform.OS === "ios" ? 0 : 20,
    paddingHorizontal: 20,
  },
  backButton: {
    paddingVertical: 5,
    flex: 1,
    alignItems: "flex-start",
  },
  backStyle: {
    paddingHorizontal: 5,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    flex: 1,
    lineHeight: 28,
  },
  placeholder: {
    // width: 40,
  },
  deleteText: {
    color: 'red',
    fontSize: 16,
  },
  menuOptionText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
  },
});

// Custom styles for menu options
const menuOptionsStyles = {
  optionsContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    marginTop: 15,
    maxWidth: 130
  },
  optionWrapper: {
    paddingVertical: 8,
  },
  optionText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
  },
};

export default EventHeader;