import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, Stack } from "expo-router";
import Colors from "@/constants/colors";
import { getOrders, Order } from "@/lib/storage";

export default function OrderDetailScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    const load = async () => {
      const orders = await getOrders();
      const found = orders.find((o) => o.id === orderId);
      setOrder(found || null);
    };
    load();
  }, [orderId]);

  if (!order) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pendente": return Colors.light.warning;
      case "em_andamento": return Colors.light.info;
      case "pronto": return Colors.light.success;
      case "entregue": return Colors.silverDark;
      case "cancelado": return Colors.light.error;
      default: return Colors.silverDark;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pendente": return "Pendente";
      case "em_andamento": return "Em Andamento";
      case "pronto": return "Pronto para Retirada";
      case "entregue": return "Entregue";
      case "cancelado": return "Cancelado";
      default: return status;
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const statusSteps = ["pendente", "em_andamento", "pronto", "entregue"];
  const currentStepIndex = statusSteps.indexOf(order.status);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: `Pedido` }} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statusCard}>
          <View
            style={[
              styles.statusIconLarge,
              { backgroundColor: getStatusColor(order.status) + "20" },
            ]}
          >
            <Ionicons
              name={
                order.status === "pronto"
                  ? "checkmark-circle"
                  : order.status === "entregue"
                  ? "checkmark-done"
                  : order.status === "cancelado"
                  ? "close-circle"
                  : order.status === "em_andamento"
                  ? "sync"
                  : "time"
              }
              size={40}
              color={getStatusColor(order.status)}
            />
          </View>
          <Text style={[styles.statusLabel, { color: getStatusColor(order.status) }]}>
            {getStatusLabel(order.status)}
          </Text>
          <Text style={styles.serviceName}>{order.serviceName}</Text>
        </View>

        {order.status !== "cancelado" && (
          <View style={styles.progressCard}>
            <Text style={styles.cardTitle}>Progresso do Pedido</Text>
            {statusSteps.map((step, index) => {
              const isActive = index <= currentStepIndex;
              const isCurrent = index === currentStepIndex;
              const labels: Record<string, string> = {
                pendente: "Pedido Recebido",
                em_andamento: "Em Andamento",
                pronto: "Pronto",
                entregue: "Entregue",
              };
              return (
                <View key={step} style={styles.stepRow}>
                  <View style={styles.stepIndicator}>
                    <View
                      style={[
                        styles.stepDot,
                        {
                          backgroundColor: isActive
                            ? Colors.gold
                            : Colors.silverLight,
                        },
                        isCurrent && styles.stepDotCurrent,
                      ]}
                    >
                      {isActive && (
                        <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                      )}
                    </View>
                    {index < statusSteps.length - 1 && (
                      <View
                        style={[
                          styles.stepLine,
                          {
                            backgroundColor:
                              index < currentStepIndex
                                ? Colors.gold
                                : Colors.silverLight,
                          },
                        ]}
                      />
                    )}
                  </View>
                  <Text
                    style={[
                      styles.stepLabel,
                      {
                        color: isActive
                          ? Colors.light.text
                          : Colors.light.textSecondary,
                        fontFamily: isCurrent
                          ? "Nunito_700Bold"
                          : "Nunito_400Regular",
                      },
                    ]}
                  >
                    {labels[step]}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        <View style={styles.detailsCard}>
          <Text style={styles.cardTitle}>Detalhes do Pedido</Text>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Serviço</Text>
            <Text style={styles.detailValue}>{order.serviceName}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Categoria</Text>
            <Text style={styles.detailValue}>{order.serviceCategory}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Data do Pedido</Text>
            <Text style={styles.detailValue}>{formatDate(order.createdAt)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Prazo Estimado</Text>
            <Text style={styles.detailValue}>{order.estimatedDelivery}</Text>
          </View>
          {order.notes ? (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Observações</Text>
              <Text style={styles.detailValue}>{order.notes}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.paymentCard}>
          <Text style={styles.cardTitle}>Pagamento</Text>
          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Valor Total</Text>
            <Text style={styles.paymentValue}>
              R$ {order.price.toFixed(2).replace(".", ",")}
            </Text>
          </View>
          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Método</Text>
            <View style={styles.pixBadge}>
              <Text style={styles.pixText}>Pix</Text>
            </View>
          </View>
          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Status</Text>
            <View
              style={[
                styles.paymentStatusBadge,
                {
                  backgroundColor:
                    order.paymentStatus === "pago"
                      ? Colors.light.success + "15"
                      : Colors.light.warning + "15",
                },
              ]}
            >
              <Text
                style={[
                  styles.paymentStatusText,
                  {
                    color:
                      order.paymentStatus === "pago"
                        ? Colors.light.success
                        : Colors.light.warning,
                  },
                ]}
              >
                {order.paymentStatus === "pago" ? "Pago" : "Aguardando"}
              </Text>
            </View>
          </View>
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
  loadingText: {
    fontSize: 16,
    fontFamily: "Nunito_500Medium",
    color: Colors.light.textSecondary,
    textAlign: "center",
    marginTop: 60,
  },
  statusCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 28,
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  statusIconLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  statusLabel: {
    fontSize: 18,
    fontFamily: "Nunito_700Bold",
  },
  serviceName: {
    fontSize: 16,
    fontFamily: "Nunito_500Medium",
    color: Colors.light.textSecondary,
    marginTop: 6,
  },
  progressCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 17,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
    marginBottom: 16,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    minHeight: 44,
  },
  stepIndicator: {
    alignItems: "center",
    width: 24,
    marginRight: 14,
  },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  stepDotCurrent: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: Colors.goldLight,
  },
  stepLine: {
    width: 2,
    height: 20,
    marginVertical: 2,
  },
  stepLabel: {
    fontSize: 15,
    marginTop: 2,
  },
  detailsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  detailLabel: {
    fontSize: 14,
    fontFamily: "Nunito_500Medium",
    color: Colors.light.textSecondary,
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontFamily: "Nunito_600SemiBold",
    color: Colors.light.text,
    flex: 1.5,
    textAlign: "right" as const,
  },
  paymentCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  paymentLabel: {
    fontSize: 14,
    fontFamily: "Nunito_500Medium",
    color: Colors.light.textSecondary,
  },
  paymentValue: {
    fontSize: 22,
    fontFamily: "Nunito_800ExtraBold",
    color: Colors.gold,
  },
  pixBadge: {
    backgroundColor: Colors.light.success + "15",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  pixText: {
    fontSize: 14,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.success,
  },
  paymentStatusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  paymentStatusText: {
    fontSize: 14,
    fontFamily: "Nunito_600SemiBold",
  },
});
