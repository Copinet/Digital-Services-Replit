import React from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, router, Stack } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { serviceCategories, services } from "@/lib/services-data";

export default function CategoryServicesScreen() {
  const { categoryId } = useLocalSearchParams<{ categoryId: string }>();
  const category = serviceCategories.find((c) => c.id === categoryId);
  const categoryServices = services.filter((s) => s.categoryId === categoryId);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: category?.name || "Serviços" }} />

      {category && (
        <View style={[styles.categoryHeader, { backgroundColor: category.color + "10" }]}>
          <View style={[styles.categoryIconLarge, { backgroundColor: category.color + "20" }]}>
            <Ionicons name={category.icon as any} size={32} color={category.color} />
          </View>
          <Text style={styles.categoryTitle}>{category.name}</Text>
          <Text style={styles.categoryDescription}>{category.description}</Text>
          {category.id === "fazemos" && (
            <View style={styles.partnerNotice}>
              <Ionicons name="information-circle" size={18} color={Colors.light.info} />
              <Text style={styles.partnerNoticeText}>
                Serviços realizados por parceiros credenciados
              </Text>
            </View>
          )}
        </View>
      )}

      <FlatList
        data={categoryServices}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push({
                pathname: "/service-detail",
                params: { serviceId: item.id },
              } as any);
            }}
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
                name={item.icon as any}
                size={24}
                color={category?.color || Colors.gold}
              />
            </View>
            <View style={styles.serviceInfo}>
              <Text style={styles.serviceName}>{item.name}</Text>
              <Text style={styles.serviceDesc} numberOfLines={2}>
                {item.description}
              </Text>
              <View style={styles.serviceMeta}>
                <Text style={styles.servicePrice}>
                  R$ {item.price.toFixed(2).replace(".", ",")}
                </Text>
                <View style={styles.timeBadge}>
                  <Ionicons name="time-outline" size={13} color={Colors.silverDark} />
                  <Text style={styles.serviceTime}>{item.estimatedTime}</Text>
                </View>
              </View>
            </View>
            <View style={styles.serviceAction}>
              {item.isPartner && (
                <View style={styles.partnerTag}>
                  <Text style={styles.partnerTagText}>Parceiro</Text>
                </View>
              )}
              <Ionicons name="chevron-forward" size={20} color={Colors.silverDark} />
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="folder-open-outline" size={48} color={Colors.silverLight} />
            <Text style={styles.emptyText}>Nenhum serviço nesta categoria</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  categoryHeader: {
    padding: 20,
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 16,
  },
  categoryIconLarge: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  categoryTitle: {
    fontSize: 22,
    fontFamily: "Nunito_800ExtraBold",
    color: Colors.light.text,
  },
  categoryDescription: {
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 4,
    textAlign: "center",
  },
  partnerNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
    backgroundColor: Colors.light.info + "10",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  partnerNoticeText: {
    fontSize: 12,
    fontFamily: "Nunito_500Medium",
    color: Colors.light.info,
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  serviceCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  serviceIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  serviceInfo: {
    flex: 1,
    marginLeft: 14,
  },
  serviceName: {
    fontSize: 16,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
  },
  serviceDesc: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 3,
  },
  serviceMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginTop: 8,
  },
  servicePrice: {
    fontSize: 16,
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
  serviceAction: {
    alignItems: "flex-end",
    gap: 8,
  },
  partnerTag: {
    backgroundColor: Colors.light.info + "15",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  partnerTagText: {
    fontSize: 10,
    fontFamily: "Nunito_600SemiBold",
    color: Colors.light.info,
  },
  empty: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 15,
    fontFamily: "Nunito_500Medium",
    color: Colors.light.textSecondary,
    marginTop: 12,
  },
});
