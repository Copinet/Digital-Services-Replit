import React from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Linking,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { storeLocations } from "@/lib/services-data";

export default function StoresScreen() {
  const handleDirections = (lat: number, lng: number, name: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const url = Platform.select({
      ios: `maps://app?daddr=${lat},${lng}&q=${encodeURIComponent(name)}`,
      android: `geo:${lat},${lng}?q=${lat},${lng}(${encodeURIComponent(name)})`,
      default: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&destination_place_id=${encodeURIComponent(name)}`,
    });
    if (url) Linking.openURL(url);
  };

  const handleCall = (phone: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const cleaned = phone.replace(/\D/g, "");
    Linking.openURL(`tel:${cleaned}`);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerCard}>
          <View style={styles.headerIcon}>
            <Ionicons name="storefront" size={32} color={Colors.gold} />
          </View>
          <Text style={styles.headerTitle}>Nossas Lojas</Text>
          <Text style={styles.headerSubtitle}>
            2 lojas próprias em Cubatão prontas para atender você
          </Text>
        </View>

        {storeLocations.map((store) => (
          <View key={store.id} style={styles.storeCard}>
            <View style={styles.storeHeader}>
              <View style={styles.storeIconContainer}>
                <Ionicons name="location" size={24} color={Colors.gold} />
              </View>
              <View style={styles.storeTitleArea}>
                <Text style={styles.storeName}>{store.name}</Text>
                {store.isOwn && (
                  <View style={styles.ownBadge}>
                    <Text style={styles.ownBadgeText}>Loja Própria</Text>
                  </View>
                )}
              </View>
            </View>

            <View style={styles.storeDetails}>
              <View style={styles.detailRow}>
                <Ionicons name="navigate-outline" size={18} color={Colors.silverDark} />
                <Text style={styles.detailText}>{store.address}</Text>
              </View>
              <View style={styles.detailRow}>
                <Ionicons name="time-outline" size={18} color={Colors.silverDark} />
                <Text style={styles.detailText}>{store.hours}</Text>
              </View>
              <View style={styles.detailRow}>
                <Ionicons name="call-outline" size={18} color={Colors.silverDark} />
                <Text style={styles.detailText}>{store.phone}</Text>
              </View>
            </View>

            <View style={styles.storeActions}>
              <Pressable
                onPress={() =>
                  handleDirections(store.latitude, store.longitude, store.name)
                }
                style={({ pressed }) => [
                  styles.actionButton,
                  styles.directionsButton,
                  { transform: [{ scale: pressed ? 0.96 : 1 }] },
                ]}
              >
                <Ionicons name="navigate" size={18} color="#FFFFFF" />
                <Text style={styles.directionsText}>Como Chegar</Text>
              </Pressable>
              <Pressable
                onPress={() => handleCall(store.phone)}
                style={({ pressed }) => [
                  styles.actionButton,
                  styles.callButton,
                  { transform: [{ scale: pressed ? 0.96 : 1 }] },
                ]}
              >
                <Ionicons name="call" size={18} color={Colors.gold} />
                <Text style={styles.callText}>Ligar</Text>
              </Pressable>
            </View>
          </View>
        ))}

        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={22} color={Colors.light.info} />
          <Text style={styles.infoText}>
            Parceiros credenciados também podem prestar serviços pela plataforma.
            Para se cadastrar como parceiro, visite uma de nossas lojas.
          </Text>
        </View>

        <View style={{ height: 40 }} />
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
    padding: 16,
  },
  headerCard: {
    alignItems: "center",
    backgroundColor: Colors.charcoal,
    borderRadius: 20,
    padding: 28,
    marginBottom: 20,
  },
  headerIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.gold + "20",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: "Nunito_800ExtraBold",
    color: "#FFFFFF",
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
    color: Colors.silverLight,
    textAlign: "center",
    marginTop: 6,
  },
  storeCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  storeHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  storeIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.gold + "15",
    alignItems: "center",
    justifyContent: "center",
  },
  storeTitleArea: {
    marginLeft: 14,
    flex: 1,
  },
  storeName: {
    fontSize: 18,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
  },
  ownBadge: {
    backgroundColor: Colors.gold + "15",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  ownBadgeText: {
    fontSize: 11,
    fontFamily: "Nunito_600SemiBold",
    color: Colors.gold,
  },
  storeDetails: {
    gap: 10,
    marginBottom: 18,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  detailText: {
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.text,
    flex: 1,
    lineHeight: 20,
  },
  storeActions: {
    flexDirection: "row",
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  directionsButton: {
    backgroundColor: Colors.gold,
  },
  directionsText: {
    fontSize: 14,
    fontFamily: "Nunito_700Bold",
    color: "#FFFFFF",
  },
  callButton: {
    backgroundColor: Colors.gold + "15",
  },
  callText: {
    fontSize: 14,
    fontFamily: "Nunito_700Bold",
    color: Colors.gold,
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: Colors.light.info + "10",
    borderRadius: 14,
    padding: 16,
  },
  infoText: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.text,
    flex: 1,
    lineHeight: 20,
  },
});
