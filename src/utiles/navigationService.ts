import * as React from "react";
import {
  StackActions,
  CommonActions,
  NavigationContainerRef,
} from "@react-navigation/native";
import type { ApplicationStackParamList } from "@/types/navigation";

type NavigationParams = {
  [key: string]: any;
};

export const navigationRef =
  React.createRef<NavigationContainerRef<ApplicationStackParamList>>();

export function navigate(
  name: keyof ApplicationStackParamList,
  params?: NavigationParams
) {
  navigationRef.current?.navigate(name, params);
}

export function navigateAndReset(
  routes: { name: string; params?: NavigationParams }[] = [],
  index = 0
) {
  navigationRef.current?.dispatch(
    CommonActions.reset({
      index,
      routes,
    })
  );
}

export function navigateAndSimpleReset(
  name: string,
  index = 0,
  params?: NavigationParams
) {
  navigationRef.current?.dispatch(
    CommonActions.reset({
      index,
      routes: [{ name, params }],
    })
  );
}

export function navigateSpecficReset(
  mainTab: string,
  childScreen: string,
  navigateScreen?: string
) {
  navigationRef.current?.dispatch(
    CommonActions.reset({
      index: 1, // Focus on the second screen (Login)
      routes: [
        {
          name: mainTab,
          params: {
            screen: childScreen,
          },
        },
        { name: navigateScreen ? navigateScreen : "Login" },
      ],
    })
  );
}

export function replace(
  name: keyof ApplicationStackParamList,
  params?: NavigationParams
) {
  navigationRef.current?.dispatch(StackActions.replace(name, params));
}
export function goBack() {
  navigationRef.current?.goBack();
}
