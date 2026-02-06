import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, router, Stack } from "expo-router";
import * as Haptics from "expo-haptics";
import * as Crypto from "expo-crypto";
import Colors from "@/constants/colors";
import { services, serviceCategories } from "@/lib/services-data";
import { saveOrder, Order } from "@/lib/storage";

export default function ServiceDetailScreen() {
  const { serviceId } = useLocalSearchParams<{ serviceId: string }>();
  const service = services.find((s) => s.id === serviceId);
  const category = service
    ? serviceCategories.find((c) => c.id === service.categoryId)
    : null;
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!service) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Serviço não encontrado</Text>
      </View>
    );
  }

  const handleOrder = async () => {
    setSubmitting(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const order: Order = {
      id: Crypto.randomUUID(),
      serviceId: service.id,
      serviceName: service.name,
      serviceCategory: category?.name || "",
      status: "pendente",
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      estimatedDelivery: service.estimatedTime,
      price: service.price,
      paymentStatus: "aguardando",
    };

    await saveOrder(order);
    setSubmitting(false);

    Alert.alert(
      "Pedido Criado!",
      `Seu pedido de "${service.name}" foi registrado com sucesso. Você pode acompanhar o status na aba Pedidos.`,
      [
        {
          text: "Ver Pedidos",
          onPress: () => router.replace("/(tabs)/orders" as any),
        },
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: service.name }} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.heroSection,
            { backgroundColor: (category?.color || Colors.gold) + "10" },
          ]}
        >
          <View
            style={[
              styles.heroIcon,
              { backgroundColor: (category?.color || Colors.gold) + "20" },
            ]}
          >
            <Ionicons
              name={service.icon as any}
              size={40}
              color={category?.color || Colors.gold}
            />
          </View>
          <Text style={styles.heroTitle}>{service.name}</Text>
          {service.isPartner && (
            <View style={styles.partnerBadge}>
              <Ionicons name="shield-checkmark" size={14} color={Colors.light.info} />
              <Text style={styles.partnerBadgeText}>Serviço via Parceiro</Text>
            </View>
          )}
        </View>

        <View style={styles.detailsCard}>
          <Text style={styles.descriptionLabel}>Descrição</Text>
          <Text style={styles.description}>{service.description}</Text>

          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Ionicons name="pricetag" size={20} color={Colors.gold} />
              <Text style={styles.infoLabel}>Valor</Text>
              <Text style={styles.infoValue}>
                R$ {service.price.toFixed(2).replace(".", ",")}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="time" size={20} color={Colors.light.info} />
              <Text style={styles.infoLabel}>Prazo</Text>
              <Text style={styles.infoValue}>{service.estimatedTime}</Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="wallet" size={20} color={Colors.light.success} />
              <Text style={styles.infoLabel}>Pagamento</Text>
              <Text style={styles.infoValue}>Pix</Text>
            </View>
          </View>

          {service.requiresDocument && (
            <View style={styles.docNotice}>
              <Ionicons
                name="alert-circle"
                size={20}
                color={Colors.light.warning}
              />
              <Text style={styles.docNoticeText}>
                Este serviço requer documentos. Você pode escanear seus
                documentos na aba Perfil para agilizar o processo.
              </Text>
            </View>
          )}
        </View>

        <View style={styles.notesSection}>
          <Text style={styles.notesLabel}>Observações (opcional)</Text>
          <TextInput
            style={styles.notesInput}
            value={notes}
            onChangeText={setNotes}
            placeholder="Adicione detalhes sobre seu pedido..."
            placeholderTextColor={Colors.silverDark}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <Pressable
          onPress={handleOrder}
          disabled={submitting}
          style={({ pressed }) => [
            styles.orderButton,
            {
              transform: [{ scale: pressed ? 0.97 : 1 }],
              opacity: submitting ? 0.6 : 1,
            },
          ]}
        >
          <Ionicons name="cart" size={22} color="#FFFFFF" />
          <Text style={styles.orderButtonText}>
            {submitting ? "Enviando..." : "Solicitar Serviço"}
          </Text>
        </Pressable>

        <View style={styles.paymentInfo}>
          <Ionicons name="logo-whatsapp" size={18} color={Colors.light.success} />
          <Text style={styles.paymentInfoText}>
            Após o pedido, você receberá o código Pix para pagamento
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
  errorText: {
    fontSize: 16,
    fontFamily: "Nunito_500Medium",
    color: Colors.light.textSecondary,
    textAlign: "center",
    marginTop: 60,
  },
  heroSection: {
    borderRadius: 20,
    padding: 28,
    alignItems: "center",
    marginBottom: 16,
  },
  heroIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 24,
    fontFamily: "Nunito_800ExtraBold",
    color: Colors.light.text,
    textAlign: "center",
  },
  partnerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    backgroundColor: Colors.light.info + "15",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  partnerBadgeText: {
    fontSize: 13,
    fontFamily: "Nunito_600SemiBold",
    color: Colors.light.info,
  },
  detailsCard: {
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
  descriptionLabel: {
    fontSize: 14,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.textSecondary,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.text,
    lineHeight: 24,
    marginBottom: 20,
  },
  infoGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  infoItem: {
    flex: 1,
    alignItems: "center",
    backgroundColor: Colors.light.background,
    borderRadius: 14,
    padding: 14,
    gap: 6,
  },
  infoLabel: {
    fontSize: 12,
    fontFamily: "Nunito_500Medium",
    color: Colors.light.textSecondary,
  },
  infoValue: {
    fontSize: 14,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
    textAlign: "center",
  },
  docNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginTop: 16,
    backgroundColor: Colors.light.warning + "10",
    padding: 14,
    borderRadius: 12,
  },
  docNoticeText: {
    fontSize: 13,
    fontFamily: "Nunito_500Medium",
    color: Colors.light.text,
    flex: 1,
    lineHeight: 20,
  },
  notesSection: {
    marginBottom: 20,
  },
  notesLabel: {
    fontSize: 15,
    fontFamily: "Nunito_600SemiBold",
    color: Colors.light.text,
    marginBottom: 8,
  },
  notesInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.text,
    minHeight: 100,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  orderButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.gold,
    borderRadius: 16,
    padding: 18,
    gap: 10,
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  orderButtonText: {
    fontSize: 18,
    fontFamily: "Nunito_700Bold",
    color: "#FFFFFF",
  },
  paymentInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
  },
  paymentInfoText: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.textSecondary,
  },
});
