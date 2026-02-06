import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { queryClient } from "@/lib/query-client";
import {
  useFonts,
  Nunito_400Regular,
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from "@expo-google-fonts/nunito";

SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerBackTitle: "Voltar" }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="service-detail"
        options={{
          headerShown: true,
          title: "Detalhes do Serviço",
          headerTintColor: "#C8A951",
          headerStyle: { backgroundColor: "#FAFAFA" },
          headerTitleStyle: { fontFamily: "Nunito_700Bold", fontSize: 18 },
        }}
      />
      <Stack.Screen
        name="category-services"
        options={{
          headerShown: true,
          title: "Serviços",
          headerTintColor: "#C8A951",
          headerStyle: { backgroundColor: "#FAFAFA" },
          headerTitleStyle: { fontFamily: "Nunito_700Bold", fontSize: 18 },
        }}
      />
      <Stack.Screen
        name="scanner"
        options={{
          headerShown: true,
          title: "Escanear Documento",
          headerTintColor: "#C8A951",
          headerStyle: { backgroundColor: "#FAFAFA" },
          headerTitleStyle: { fontFamily: "Nunito_700Bold", fontSize: 18 },
        }}
      />
      <Stack.Screen
        name="chat"
        options={{
          headerShown: true,
          title: "Suporte",
          headerTintColor: "#C8A951",
          headerStyle: { backgroundColor: "#FAFAFA" },
          headerTitleStyle: { fontFamily: "Nunito_700Bold", fontSize: 18 },
        }}
      />
      <Stack.Screen
        name="stores"
        options={{
          headerShown: true,
          title: "Nossas Lojas",
          headerTintColor: "#C8A951",
          headerStyle: { backgroundColor: "#FAFAFA" },
          headerTitleStyle: { fontFamily: "Nunito_700Bold", fontSize: 18 },
        }}
      />
      <Stack.Screen
        name="order-detail"
        options={{
          headerShown: true,
          title: "Detalhes do Pedido",
          headerTintColor: "#C8A951",
          headerStyle: { backgroundColor: "#FAFAFA" },
          headerTitleStyle: { fontFamily: "Nunito_700Bold", fontSize: 18 },
        }}
      />
      <Stack.Screen
        name="quick-print"
        options={{
          headerShown: true,
          title: "Impressão Rápida",
          headerTintColor: "#C8A951",
          headerStyle: { backgroundColor: "#FAFAFA" },
          headerTitleStyle: { fontFamily: "Nunito_700Bold", fontSize: 18 },
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Nunito_400Regular,
    Nunito_500Medium,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <GestureHandlerRootView>
          <KeyboardProvider>
            <RootLayoutNav />
          </KeyboardProvider>
        </GestureHandlerRootView>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
