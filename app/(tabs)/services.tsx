import React from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { serviceCategories, services } from "@/lib/services-data";

export default function ServicesScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const handleCategoryPress = (categoryId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({
      pathname: "/category-services",
      params: { categoryId },
    } as any);
  };

  const handleServicePress = (serviceId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({
      pathname: "/service-detail",
      params: { serviceId },
    } as any);
  };

  const popularServices = services.filter(
    (s) => ["foto_3x4", "copia_pb", "impressao_doc", "certidao_nascimento", "cartao_visita", "consulta_cpf"].includes(s.id)
  );

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + webTopInset + 16 },
        ]}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        <Text style={styles.pageTitle}>Serviços</Text>
        <Text style={styles.pageSubtitle}>
          Encontre o serviço que você precisa
        </Text>

        <View style={styles.categoriesRow}>
          {serviceCategories.map((cat) => (
            <Pressable
              key={cat.id}
              onPress={() => handleCategoryPress(cat.id)}
              style={({ pressed }) => [
                styles.categoryChip,
                { backgroundColor: cat.color + "15", transform: [{ scale: pressed ? 0.95 : 1 }] },
              ]}
            >
              <Ionicons name={cat.icon as any} size={22} color={cat.color} />
              <Text style={[styles.categoryChipLabel, { color: cat.color }]}>
                {cat.name}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mais Populares</Text>
          {popularServices.map((service) => {
            const category = serviceCategories.find(
              (c) => c.id === service.categoryId
            );
            return (
              <Pressable
                key={service.id}
                onPress={() => handleServicePress(service.id)}
                style={({ pressed }) => [
                  styles.serviceCard,
                  { transform: [{ scale: pressed ? 0.98 : 1 }] },
                ]}
              >
                <View
                  style={[
                    styles.serviceIcon,
                    { backgroundColor: (category?.color || Colors.gold) + "20" },
                  ]}
                >
                  <Ionicons
                    name={service.icon as any}
                    size={24}
                    color={category?.color || Colors.gold}
                  />
                </View>
                <View style={styles.serviceInfo}>
                  <Text style={styles.serviceName}>{service.name}</Text>
                  <Text style={styles.serviceDesc} numberOfLines={1}>
                    {service.description}
                  </Text>
                  <View style={styles.serviceMetaRow}>
                    <Text style={styles.servicePrice}>
                      R$ {service.price.toFixed(2).replace(".", ",")}
                    </Text>
                    <View style={styles.timeBadge}>
                      <Ionicons
                        name="time-outline"
                        size={12}
                        color={Colors.silverDark}
                      />
                      <Text style={styles.serviceTime}>{service.estimatedTime}</Text>
                    </View>
                  </View>
                </View>
                {service.isPartner && (
                  <View style={styles.partnerBadge}>
                    <Text style={styles.partnerBadgeText}>Parceiro</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Todas as Categorias</Text>
          {serviceCategories.map((cat) => {
            const catServices = services.filter(
              (s) => s.categoryId === cat.id
            );
            return (
              <Pressable
                key={cat.id}
                onPress={() => handleCategoryPress(cat.id)}
                style={({ pressed }) => [
                  styles.categoryFullCard,
                  { transform: [{ scale: pressed ? 0.98 : 1 }] },
                ]}
              >
                <View
                  style={[
                    styles.categoryFullIcon,
                    { backgroundColor: cat.color + "20" },
                  ]}
                >
                  <Ionicons name={cat.icon as any} size={28} color={cat.color} />
                </View>
                <View style={styles.categoryFullInfo}>
                  <Text style={styles.categoryFullName}>{cat.name}</Text>
                  <Text style={styles.categoryFullCount}>
                    {catServices.length} serviço{catServices.length !== 1 ? "s" : ""}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={22}
                  color={Colors.silverDark}
                />
              </Pressable>
            );
          })}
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
    paddingHorizontal: 16,
  },
  pageTitle: {
    fontSize: 28,
    fontFamily: "Nunito_800ExtraBold",
    color: Colors.light.text,
  },
  pageSubtitle: {
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 4,
    marginBottom: 20,
  },
  categoriesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 8,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 8,
  },
  categoryChipLabel: {
    fontSize: 14,
    fontFamily: "Nunito_600SemiBold",
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
    marginBottom: 14,
  },
  serviceCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  serviceIcon: {
    width: 50,
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  serviceInfo: {
    flex: 1,
    marginLeft: 12,
  },
  serviceName: {
    fontSize: 15,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
  },
  serviceDesc: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  serviceMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    gap: 12,
  },
  servicePrice: {
    fontSize: 15,
    fontFamily: "Nunito_700Bold",
    color: Colors.gold,
  },
  timeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  serviceTime: {
    fontSize: 12,
    fontFamily: "Nunito_500Medium",
    color: Colors.silverDark,
  },
  partnerBadge: {
    backgroundColor: Colors.light.info + "15",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  partnerBadgeText: {
    fontSize: 11,
    fontFamily: "Nunito_600SemiBold",
    color: Colors.light.info,
  },
  categoryFullCard: {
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
  categoryFullIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryFullInfo: {
    flex: 1,
    marginLeft: 14,
  },
  categoryFullName: {
    fontSize: 17,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
  },
  categoryFullCount: {
    fontSize: 13,
    fontFamily: "Nunito_500Medium",
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
});
