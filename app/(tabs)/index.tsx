import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Platform,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { serviceCategories } from "@/lib/services-data";
import { storeLocations } from "@/lib/services-data";
import { getOrders, Order } from "@/lib/storage";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const loadOrders = async () => {
    const orders = await getOrders();
    setRecentOrders(orders.slice(0, 3));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  };

  const handlePress = (route: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(route as any);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pendente":
        return Colors.light.warning;
      case "em_andamento":
        return Colors.light.info;
      case "pronto":
        return Colors.light.success;
      case "entregue":
        return Colors.silverDark;
      case "cancelado":
        return Colors.light.error;
      default:
        return Colors.silverDark;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pendente":
        return "Pendente";
      case "em_andamento":
        return "Em Andamento";
      case "pronto":
        return "Pronto";
      case "entregue":
        return "Entregue";
      case "cancelado":
        return "Cancelado";
      default:
        return status;
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + webTopInset + 16 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.gold} />
        }
        contentInsetAdjustmentBehavior="automatic"
      >
        <LinearGradient
          colors={["#1E1E2E", "#2A2A3C", "#3A3A4C"]}
          style={styles.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.headerContent}>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.greeting}>Bem-vindo(a) ao</Text>
                <Text style={styles.appName}>Copinet</Text>
                <Text style={styles.tagline}>Serviços Digitais</Text>
              </View>
              <Pressable
                onPress={() => handlePress("/chat")}
                style={({ pressed }) => [
                  styles.chatButton,
                  { opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <Ionicons name="chatbubble-ellipses" size={24} color="#FFFFFF" />
              </Pressable>
            </View>
            <Text style={styles.headerDesc}>
              Sua central de serviços em Cubatão
            </Text>
          </View>
        </LinearGradient>

        <Pressable
          onPress={() => handlePress("/quick-print")}
          style={({ pressed }) => [
            styles.quickPrintBanner,
            { transform: [{ scale: pressed ? 0.98 : 1 }] },
          ]}
        >
          <LinearGradient
            colors={[Colors.gold, Colors.goldDark]}
            style={styles.quickPrintGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.quickPrintIconWrap}>
              <Ionicons name="print" size={32} color="#FFFFFF" />
            </View>
            <View style={styles.quickPrintContent}>
              <Text style={styles.quickPrintTitle}>Impressão Rápida</Text>
              <Text style={styles.quickPrintDesc}>
                Envie PDF ou imagens e retire na loja
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="rgba(255,255,255,0.7)" />
          </LinearGradient>
        </Pressable>

        <View style={styles.quickActionsSection}>
          <Text style={styles.sectionTitle}>Acesso Rápido</Text>
          <View style={styles.quickActionsGrid}>
            <Pressable
              onPress={() => handlePress("/scanner")}
              style={({ pressed }) => [
                styles.quickAction,
                { transform: [{ scale: pressed ? 0.96 : 1 }] },
              ]}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: "#C8A95120" }]}>
                <Ionicons name="camera" size={28} color={Colors.gold} />
              </View>
              <Text style={styles.quickActionLabel}>Escanear{"\n"}Documento</Text>
            </Pressable>

            <Pressable
              onPress={() => handlePress("/stores")}
              style={({ pressed }) => [
                styles.quickAction,
                { transform: [{ scale: pressed ? 0.96 : 1 }] },
              ]}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: "#007AFF20" }]}>
                <Ionicons name="location" size={28} color={Colors.light.info} />
              </View>
              <Text style={styles.quickActionLabel}>Encontrar{"\n"}Loja</Text>
            </Pressable>

            <Pressable
              onPress={() => handlePress("/chat")}
              style={({ pressed }) => [
                styles.quickAction,
                { transform: [{ scale: pressed ? 0.96 : 1 }] },
              ]}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: "#34C75920" }]}>
                <Ionicons name="chatbubbles" size={28} color={Colors.light.success} />
              </View>
              <Text style={styles.quickActionLabel}>Falar com{"\n"}Suporte</Text>
            </Pressable>

            <Pressable
              onPress={() =>
                handlePress({
                  pathname: "/category-services",
                  params: { categoryId: "fazemos" },
                } as any)
              }
              style={({ pressed }) => [
                styles.quickAction,
                { transform: [{ scale: pressed ? 0.96 : 1 }] },
              ]}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: "#FF950020" }]}>
                <Ionicons name="hand-left" size={28} color={Colors.light.warning} />
              </View>
              <Text style={styles.quickActionLabel}>Fazemos{"\n"}pra Você</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Categorias de Serviços</Text>
          {serviceCategories.map((cat) => (
            <Pressable
              key={cat.id}
              onPress={() =>
                handlePress({
                  pathname: "/category-services",
                  params: { categoryId: cat.id },
                } as any)
              }
              style={({ pressed }) => [
                styles.categoryCard,
                { transform: [{ scale: pressed ? 0.98 : 1 }] },
              ]}
            >
              <View style={[styles.categoryIcon, { backgroundColor: cat.color + "20" }]}>
                <Ionicons name={cat.icon as any} size={26} color={cat.color} />
              </View>
              <View style={styles.categoryInfo}>
                <Text style={styles.categoryName}>{cat.name}</Text>
                <Text style={styles.categoryDesc}>{cat.description}</Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color={Colors.silverDark} />
            </Pressable>
          ))}
        </View>

        {recentOrders.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Pedidos Recentes</Text>
            {recentOrders.map((order) => (
              <Pressable
                key={order.id}
                onPress={() =>
                  handlePress({
                    pathname: "/order-detail",
                    params: { orderId: order.id },
                  } as any)
                }
                style={({ pressed }) => [
                  styles.orderCard,
                  { transform: [{ scale: pressed ? 0.98 : 1 }] },
                ]}
              >
                <View style={styles.orderCardLeft}>
                  <Text style={styles.orderName}>{order.serviceName}</Text>
                  <View style={styles.orderStatusRow}>
                    <View
                      style={[
                        styles.statusDot,
                        { backgroundColor: getStatusColor(order.status) },
                      ]}
                    />
                    <Text
                      style={[
                        styles.orderStatus,
                        { color: getStatusColor(order.status) },
                      ]}
                    >
                      {getStatusLabel(order.status)}
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color={Colors.silverDark} />
              </Pressable>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nossas Lojas</Text>
          {storeLocations.map((store) => (
            <Pressable
              key={store.id}
              onPress={() => handlePress("/stores")}
              style={({ pressed }) => [
                styles.storeCard,
                { transform: [{ scale: pressed ? 0.98 : 1 }] },
              ]}
            >
              <View style={styles.storeIcon}>
                <Ionicons name="storefront" size={24} color={Colors.gold} />
              </View>
              <View style={styles.storeInfo}>
                <Text style={styles.storeName}>{store.name}</Text>
                <Text style={styles.storeAddress}>{store.address}</Text>
                <Text style={styles.storeHours}>{store.hours}</Text>
              </View>
            </Pressable>
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  headerGradient: {
    marginHorizontal: 16,
    borderRadius: 20,
    overflow: "hidden",
  },
  headerContent: {
    padding: 24,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  greeting: {
    fontSize: 15,
    color: "#A8B0B8",
    fontFamily: "Nunito_400Regular",
  },
  appName: {
    fontSize: 32,
    color: "#C8A951",
    fontFamily: "Nunito_800ExtraBold",
    marginTop: 2,
  },
  tagline: {
    fontSize: 16,
    color: "#D4D8DC",
    fontFamily: "Nunito_600SemiBold",
    marginTop: 2,
  },
  headerDesc: {
    fontSize: 14,
    color: "#A8B0B880",
    fontFamily: "Nunito_400Regular",
    marginTop: 12,
  },
  chatButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#C8A95130",
    alignItems: "center",
    justifyContent: "center",
  },
  quickPrintBanner: {
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 5,
  },
  quickPrintGradient: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
    gap: 14,
  },
  quickPrintIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  quickPrintContent: {
    flex: 1,
  },
  quickPrintTitle: {
    fontSize: 18,
    fontFamily: "Nunito_800ExtraBold",
    color: "#FFFFFF",
  },
  quickPrintDesc: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    color: "rgba(255,255,255,0.8)",
    marginTop: 2,
  },
  quickActionsSection: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
    marginBottom: 14,
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  quickAction: {
    width: "47%" as any,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  quickActionLabel: {
    fontSize: 13,
    fontFamily: "Nunito_600SemiBold",
    color: Colors.light.text,
    flex: 1,
  },
  section: {
    marginTop: 28,
    paddingHorizontal: 16,
  },
  categoryCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  categoryIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryInfo: {
    flex: 1,
    marginLeft: 14,
  },
  categoryName: {
    fontSize: 16,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
  },
  categoryDesc: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  orderCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  orderCardLeft: {
    flex: 1,
  },
  orderName: {
    fontSize: 15,
    fontFamily: "Nunito_600SemiBold",
    color: Colors.light.text,
  },
  orderStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  orderStatus: {
    fontSize: 13,
    fontFamily: "Nunito_600SemiBold",
  },
  storeCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  storeIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#C8A95115",
    alignItems: "center",
    justifyContent: "center",
  },
  storeInfo: {
    flex: 1,
    marginLeft: 14,
  },
  storeName: {
    fontSize: 16,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
  },
  storeAddress: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 3,
  },
  storeHours: {
    fontSize: 12,
    fontFamily: "Nunito_500Medium",
    color: Colors.gold,
    marginTop: 4,
  },
});
