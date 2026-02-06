import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import {
  getUserProfile,
  saveUserProfile,
  UserProfile,
  getScannedDocs,
  ScannedDocument,
} from "@/lib/storage";
import * as Crypto from "expo-crypto";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [scannedDocs, setScannedDocs] = useState<ScannedDocument[]>([]);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");

  const loadData = async () => {
    const p = await getUserProfile();
    setProfile(p);
    if (p) {
      setName(p.name);
      setPhone(p.phone);
      setEmail(p.email);
      setCpf(p.cpf);
    }
    const docs = await getScannedDocs();
    setScannedDocs(docs);
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Atenção", "Por favor, preencha seu nome.");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const updatedProfile: UserProfile = {
      id: profile?.id || Crypto.randomUUID(),
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      cpf: cpf.trim(),
      createdAt: profile?.createdAt || new Date().toISOString(),
    };
    await saveUserProfile(updatedProfile);
    setProfile(updatedProfile);
    setEditing(false);
  };

  const formatCPF = (value: string) => {
    const nums = value.replace(/\D/g, "").slice(0, 11);
    if (nums.length <= 3) return nums;
    if (nums.length <= 6) return `${nums.slice(0, 3)}.${nums.slice(3)}`;
    if (nums.length <= 9)
      return `${nums.slice(0, 3)}.${nums.slice(3, 6)}.${nums.slice(6)}`;
    return `${nums.slice(0, 3)}.${nums.slice(3, 6)}.${nums.slice(6, 9)}-${nums.slice(9)}`;
  };

  const formatPhone = (value: string) => {
    const nums = value.replace(/\D/g, "").slice(0, 11);
    if (nums.length <= 2) return `(${nums}`;
    if (nums.length <= 7) return `(${nums.slice(0, 2)}) ${nums.slice(2)}`;
    return `(${nums.slice(0, 2)}) ${nums.slice(2, 7)}-${nums.slice(7)}`;
  };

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
        <Text style={styles.pageTitle}>Meu Perfil</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatarCircle}>
            <Ionicons name="person" size={36} color={Colors.gold} />
          </View>
          {profile && !editing ? (
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{profile.name}</Text>
              {profile.phone ? (
                <View style={styles.infoRow}>
                  <Ionicons name="call-outline" size={16} color={Colors.silverDark} />
                  <Text style={styles.infoText}>{profile.phone}</Text>
                </View>
              ) : null}
              {profile.email ? (
                <View style={styles.infoRow}>
                  <Ionicons name="mail-outline" size={16} color={Colors.silverDark} />
                  <Text style={styles.infoText}>{profile.email}</Text>
                </View>
              ) : null}
              {profile.cpf ? (
                <View style={styles.infoRow}>
                  <Ionicons name="card-outline" size={16} color={Colors.silverDark} />
                  <Text style={styles.infoText}>{profile.cpf}</Text>
                </View>
              ) : null}
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setEditing(true);
                }}
                style={({ pressed }) => [
                  styles.editButton,
                  { opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <Ionicons name="create-outline" size={18} color={Colors.gold} />
                <Text style={styles.editButtonText}>Editar</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.formContainer}>
              <Text style={styles.formLabel}>Nome Completo</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Seu nome completo"
                placeholderTextColor={Colors.silverDark}
                autoCapitalize="words"
              />
              <Text style={styles.formLabel}>Telefone</Text>
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={(t) => setPhone(formatPhone(t))}
                placeholder="(13) 99999-0000"
                placeholderTextColor={Colors.silverDark}
                keyboardType="phone-pad"
              />
              <Text style={styles.formLabel}>E-mail</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="seu@email.com"
                placeholderTextColor={Colors.silverDark}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <Text style={styles.formLabel}>CPF</Text>
              <TextInput
                style={styles.input}
                value={cpf}
                onChangeText={(t) => setCpf(formatCPF(t))}
                placeholder="000.000.000-00"
                placeholderTextColor={Colors.silverDark}
                keyboardType="number-pad"
              />
              <Pressable
                onPress={handleSave}
                style={({ pressed }) => [
                  styles.saveButton,
                  { transform: [{ scale: pressed ? 0.97 : 1 }] },
                ]}
              >
                <Text style={styles.saveButtonText}>Salvar</Text>
              </Pressable>
              {profile && (
                <Pressable
                  onPress={() => {
                    setEditing(false);
                    setName(profile.name);
                    setPhone(profile.phone);
                    setEmail(profile.email);
                    setCpf(profile.cpf);
                  }}
                  style={styles.cancelButton}
                >
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </Pressable>
              )}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Documentos Escaneados</Text>
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push("/scanner" as any);
              }}
              style={({ pressed }) => [
                styles.addDocButton,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Ionicons name="add" size={22} color={Colors.gold} />
            </Pressable>
          </View>

          {scannedDocs.length === 0 ? (
            <View style={styles.emptyDocs}>
              <Ionicons name="scan-outline" size={40} color={Colors.silverLight} />
              <Text style={styles.emptyDocsText}>
                Nenhum documento escaneado ainda
              </Text>
              <Pressable
                onPress={() => router.push("/scanner" as any)}
                style={({ pressed }) => [
                  styles.scanButton,
                  { transform: [{ scale: pressed ? 0.97 : 1 }] },
                ]}
              >
                <Ionicons name="camera" size={20} color="#FFFFFF" />
                <Text style={styles.scanButtonText}>Escanear Documento</Text>
              </Pressable>
            </View>
          ) : (
            scannedDocs.map((doc) => (
              <View key={doc.id} style={styles.docCard}>
                <View style={styles.docIcon}>
                  <Ionicons
                    name={doc.type === "rg" ? "card" : "car"}
                    size={22}
                    color={Colors.gold}
                  />
                </View>
                <View style={styles.docInfo}>
                  <Text style={styles.docType}>
                    {doc.type === "rg" ? "RG" : "CNH"}
                  </Text>
                  <Text style={styles.docName}>{doc.name || "Sem nome"}</Text>
                  {doc.cpf ? (
                    <Text style={styles.docDetail}>CPF: {doc.cpf}</Text>
                  ) : null}
                </View>
              </View>
            ))
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mais Opções</Text>

          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/stores" as any);
            }}
            style={({ pressed }) => [
              styles.menuItem,
              { transform: [{ scale: pressed ? 0.98 : 1 }] },
            ]}
          >
            <Ionicons name="location-outline" size={22} color={Colors.gold} />
            <Text style={styles.menuItemText}>Nossas Lojas</Text>
            <Ionicons name="chevron-forward" size={20} color={Colors.silverDark} />
          </Pressable>

          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/chat" as any);
            }}
            style={({ pressed }) => [
              styles.menuItem,
              { transform: [{ scale: pressed ? 0.98 : 1 }] },
            ]}
          >
            <Ionicons name="chatbubble-outline" size={22} color={Colors.gold} />
            <Text style={styles.menuItemText}>Suporte</Text>
            <Ionicons name="chevron-forward" size={20} color={Colors.silverDark} />
          </Pressable>
        </View>

        <View style={{ height: 120 }} />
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
    marginBottom: 20,
  },
  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.gold + "15",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 16,
  },
  profileInfo: {
    alignItems: "center",
  },
  profileName: {
    fontSize: 22,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  infoText: {
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.textSecondary,
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 14,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Colors.gold + "15",
  },
  editButtonText: {
    fontSize: 14,
    fontFamily: "Nunito_600SemiBold",
    color: Colors.gold,
  },
  formContainer: {
    marginTop: 8,
  },
  formLabel: {
    fontSize: 14,
    fontFamily: "Nunito_600SemiBold",
    color: Colors.light.text,
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.text,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  saveButton: {
    backgroundColor: Colors.gold,
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    marginTop: 20,
  },
  saveButtonText: {
    fontSize: 16,
    fontFamily: "Nunito_700Bold",
    color: "#FFFFFF",
  },
  cancelButton: {
    alignItems: "center",
    marginTop: 12,
    padding: 10,
  },
  cancelButtonText: {
    fontSize: 15,
    fontFamily: "Nunito_600SemiBold",
    color: Colors.silverDark,
  },
  section: {
    marginTop: 28,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
  },
  addDocButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.gold + "15",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyDocs: {
    alignItems: "center",
    paddingVertical: 32,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 24,
  },
  emptyDocsText: {
    fontSize: 15,
    fontFamily: "Nunito_500Medium",
    color: Colors.light.textSecondary,
    marginTop: 12,
    marginBottom: 16,
  },
  scanButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.gold,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  scanButtonText: {
    fontSize: 15,
    fontFamily: "Nunito_600SemiBold",
    color: "#FFFFFF",
  },
  docCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  docIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.gold + "15",
    alignItems: "center",
    justifyContent: "center",
  },
  docInfo: {
    flex: 1,
    marginLeft: 12,
  },
  docType: {
    fontSize: 12,
    fontFamily: "Nunito_700Bold",
    color: Colors.gold,
    textTransform: "uppercase" as const,
  },
  docName: {
    fontSize: 15,
    fontFamily: "Nunito_600SemiBold",
    color: Colors.light.text,
    marginTop: 2,
  },
  docDetail: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  menuItemText: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Nunito_600SemiBold",
    color: Colors.light.text,
  },
});
