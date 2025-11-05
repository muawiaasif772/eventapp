import React, { memo } from "react";
import { View, StyleSheet, Platform, TouchableOpacity } from "react-native";
import {
  GoogleSignin,
  statusCodes,
} from "@react-native-google-signin/google-signin";
import { AccessToken, LoginManager } from "react-native-fbsdk-next";
import { useSelector, useDispatch } from "react-redux";
import appleAuth from "@invertase/react-native-apple-authentication";
import { storage } from "@/utiles/constants";

import { Images } from "@/theme/Images";
import { androidAppleLogin } from "@/utiles/functions";

// import { setUser } from "@/redux/login/reducer";
import { navigate } from "@/utiles/navigationService";
import { showMessage } from "react-native-flash-message";
import Config from "react-native-config";
import { useAuthQuery } from "@/api/auth/useAuthQuery";
import { setUser, setUserUpdate } from "@/redux/auth/reducer";

GoogleSignin.configure({
  webClientId: `${Config.GOOGLE_WEB_CLIENT_ID}`,
  iosClientId: `${Config.GOOGLE_IOS_CLIENT_ID}`,
  scopes: ["profile", "email"],
  forceCodeForRefreshToken: true,
  offlineAccess: true,
});

const SocialComponent: React.FC = () => {
  const { Google, Apple, Facebook } = Images;

  const dispatch = useDispatch();

  const handleSuccess = (data: any) => {
    // showMessage({
    //   type: "success",
    //   message: `${data?.message}`,
    //   floating: true,
    // });
    if (data?.data?.access_token) {
      storage.set("accessToken", data?.data?.access_token);
      dispatch(setUserUpdate({}));
      dispatch(setUser(data?.data));
    }
  };

  const { socialAuthPost, isLoadingSocialAuth } = useAuthQuery({
    onSuccess: handleSuccess,
  });

  const signInGoogle = async () => {
    try {
      await GoogleSignin.signOut();
      await GoogleSignin.hasPlayServices();
      await GoogleSignin.signIn();

      await GoogleSignin.getTokens().then(async (res) => {
        socialAuthPost({
          type: "google",
          payload: { access_token: res.accessToken },
        });
        // await GoogleSignin.signOut();
      });
    } catch (error) {
      // if (error?.code === statusCodes.SIGN_IN_CANCELLED) {
      // } else if (error?.code === statusCodes.IN_PROGRESS) {
      // } else if (error?.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      // } else {
      // }
    }
  };

  const facebooksignUp = async () => {
    try {
      if (Platform.OS === "android") {
        LoginManager.setLoginBehavior("web_only");
      }
      const result = await LoginManager.logInWithPermissions([
        "public_profile",
      ]);

      if (result.isCancelled) {
      } else {
        await AccessToken.getCurrentAccessToken()
          .then(async (res) => {
            const token = res?.accessToken?.toString();
            socialAuthPost({
              type: "facebook",
              payload: { access_token: token },
            });
            // let data = { access_token: token }
            // props.facebookLoginUser(data)
          })
          .catch((err) => {
            err;
          });
      }
    } catch (err) {
      err;
    }
  };

  const onIosAppleLogin = async () => {
    try {
      // performs login request
      const appleAuthRequestResponse = await appleAuth.performRequest({
        requestedOperation: appleAuth.Operation.LOGIN,
        requestedScopes: [appleAuth.Scope.EMAIL, appleAuth.Scope.FULL_NAME],
      });
      const credentialState = await appleAuth.getCredentialStateForUser(
        appleAuthRequestResponse.user
      );

      if (credentialState === appleAuth.State.AUTHORIZED) {
      }
      const data = {
        access_token: appleAuthRequestResponse.identityToken,
        // code: appleAuthRequestResponse.authorizationCode,
        // id_token: appleAuthRequestResponse.identityToken,
      };
      socialAuthPost({
        type: "apple",
        payload: data,
      });
    } catch (error: any) {
    

      if (error?.code === statusCodes.SIGN_IN_CANCELLED) {
      } else if (error?.code === statusCodes.IN_PROGRESS) {
      } else if (error?.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      } else {
      }
    }
  };

  const onAndroidAppleLogin = async () => {
    const appleData = await androidAppleLogin();
    socialAuthPost({
      type: "apple",
      payload: appleData || "",
    });
  };

  return (
    <View>
      <View style={[styles.socialButtons, Platform.OS === "ios" && styles.socialIosButtons]}>
        {/* <TouchableOpacity
          style={styles.socialButton}
        onPress={facebooksignUp}
        >
          <Facebook />
        </TouchableOpacity> */}
        <TouchableOpacity style={styles.socialButton} onPress={signInGoogle}>
          <Google />
        </TouchableOpacity>
        {
          Platform.OS === "ios" && (
            <TouchableOpacity
              style={styles.socialButton}
              onPress={
                onIosAppleLogin
              }
            >
              <Apple />
            </TouchableOpacity>
          )
        }

      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  socialButtons: {
    flexDirection: "row",
    width: "85%",
  },
  socialIosButtons: {
    justifyContent: "space-around",

  },
  socialButton: {
    backgroundColor: "#222222",
    width: 65,
    height: 65,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 10,
    borderColor: "#676869",
    borderWidth: 1,
  },
});

export default memo(SocialComponent);
