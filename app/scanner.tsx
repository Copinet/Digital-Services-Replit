import React, { useState, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Alert,
  ScrollView,
  TextInput,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import * as Crypto from "expo-crypto";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { Image } from "expo-image";
import Colors from "@/constants/colors";
import { saveScannedDoc, ScannedDocument } from "@/lib/storage";

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [docType, setDocType] = useState<"rg" | "cnh">("rg");
  const [extractedData, setExtractedData] = useState({
    name: "",
    cpf: "",
    rg: "",
    birthDate: "",
    filiation: "",
  });
  const [showForm, setShowForm] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  const simulateOCR = () => {
    setShowForm(true);
  };

  const handleTakePhoto = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
        });
        if (photo) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setCapturedImage(photo.uri);
          simulateOCR();
        }
      } catch (e) {
        Alert.alert("Erro", "Não foi possível tirar a foto. Tente novamente.");
      }
    }
  };

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setCapturedImage(result.assets[0].uri);
      simulateOCR();
    }
  };

  const handleSave = async () => {
    if (!extractedData.name.trim()) {
      Alert.alert("Atenção", "Por favor, preencha pelo menos o nome.");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const doc: ScannedDocument = {
      id: Crypto.randomUUID(),
      type: docType,
      name: extractedData.name.trim(),
      cpf: extractedData.cpf.trim(),
      rg: extractedData.rg.trim(),
      birthDate: extractedData.birthDate.trim(),
      filiation: extractedData.filiation.trim(),
      imageUri: capturedImage || "",
      scannedAt: new Date().toISOString(),
    };
    await saveScannedDoc(doc);
    Alert.alert("Sucesso!", "Documento salvo com sucesso.", [
      { text: "OK", onPress: () => router.back() },
    ]);
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setShowForm(false);
    setExtractedData({ name: "", cpf: "", rg: "", birthDate: "", filiation: "" });
  };

  if (!permission) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.loadingText}>Carregando câmera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="camera-outline" size={56} color={Colors.silverLight} />
        <Text style={styles.permTitle}>Acesso à Câmera</Text>
        <Text style={styles.permDesc}>
          Precisamos de acesso à câmera para escanear seus documentos
        </Text>
        <Pressable
          onPress={requestPermission}
          style={({ pressed }) => [
            styles.permButton,
            { transform: [{ scale: pressed ? 0.97 : 1 }] },
          ]}
        >
          <Text style={styles.permButtonText}>Permitir Câmera</Text>
        </Pressable>
        <Pressable
          onPress={handlePickImage}
          style={({ pressed }) => [
            styles.galleryButton,
            { opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Ionicons name="images-outline" size={20} color={Colors.gold} />
          <Text style={styles.galleryButtonText}>Escolher da Galeria</Text>
        </Pressable>
      </View>
    );
  }

  if (showForm && capturedImage) {
    return (
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.formScrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.previewContainer}>
            <Image
              source={{ uri: capturedImage }}
              style={styles.previewImage}
              contentFit="cover"
            />
            <Pressable onPress={handleRetake} style={styles.retakeButton}>
              <Ionicons name="refresh" size={18} color="#FFFFFF" />
              <Text style={styles.retakeText}>Nova Foto</Text>
            </Pressable>
          </View>

          <View style={styles.typeSelector}>
            <Pressable
              onPress={() => setDocType("rg")}
              style={[
                styles.typeOption,
                docType === "rg" && styles.typeOptionActive,
              ]}
            >
              <Ionicons
                name="card"
                size={20}
                color={docType === "rg" ? "#FFFFFF" : Colors.silverDark}
              />
              <Text
                style={[
                  styles.typeOptionText,
                  docType === "rg" && styles.typeOptionTextActive,
                ]}
              >
                RG
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setDocType("cnh")}
              style={[
                styles.typeOption,
                docType === "cnh" && styles.typeOptionActive,
              ]}
            >
              <Ionicons
                name="car"
                size={20}
                color={docType === "cnh" ? "#FFFFFF" : Colors.silverDark}
              />
              <Text
                style={[
                  styles.typeOptionText,
                  docType === "cnh" && styles.typeOptionTextActive,
                ]}
              >
                CNH
              </Text>
            </Pressable>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Dados Extraídos</Text>
            <Text style={styles.formHint}>
              Confira e corrija os dados do documento
            </Text>

            <Text style={styles.fieldLabel}>Nome Completo</Text>
            <TextInput
              style={styles.input}
              value={extractedData.name}
              onChangeText={(t) =>
                setExtractedData((p) => ({ ...p, name: t }))
              }
              placeholder="Nome do titular"
              placeholderTextColor={Colors.silverDark}
              autoCapitalize="words"
            />

            <Text style={styles.fieldLabel}>CPF</Text>
            <TextInput
              style={styles.input}
              value={extractedData.cpf}
              onChangeText={(t) =>
                setExtractedData((p) => ({ ...p, cpf: t }))
              }
              placeholder="000.000.000-00"
              placeholderTextColor={Colors.silverDark}
              keyboardType="number-pad"
            />

            <Text style={styles.fieldLabel}>
              {docType === "rg" ? "RG" : "Registro CNH"}
            </Text>
            <TextInput
              style={styles.input}
              value={extractedData.rg}
              onChangeText={(t) =>
                setExtractedData((p) => ({ ...p, rg: t }))
              }
              placeholder={docType === "rg" ? "00.000.000-0" : "00000000000"}
              placeholderTextColor={Colors.silverDark}
              keyboardType="number-pad"
            />

            <Text style={styles.fieldLabel}>Data de Nascimento</Text>
            <TextInput
              style={styles.input}
              value={extractedData.birthDate}
              onChangeText={(t) =>
                setExtractedData((p) => ({ ...p, birthDate: t }))
              }
              placeholder="DD/MM/AAAA"
              placeholderTextColor={Colors.silverDark}
              keyboardType="number-pad"
            />

            <Text style={styles.fieldLabel}>Filiação</Text>
            <TextInput
              style={styles.input}
              value={extractedData.filiation}
              onChangeText={(t) =>
                setExtractedData((p) => ({ ...p, filiation: t }))
              }
              placeholder="Nome dos pais"
              placeholderTextColor={Colors.silverDark}
              autoCapitalize="words"
            />
          </View>

          <Pressable
            onPress={handleSave}
            style={({ pressed }) => [
              styles.saveButton,
              { transform: [{ scale: pressed ? 0.97 : 1 }] },
            ]}
          >
            <Ionicons name="checkmark-circle" size={22} color="#FFFFFF" />
            <Text style={styles.saveButtonText}>Salvar Documento</Text>
          </Pressable>

          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {Platform.OS !== "web" ? (
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing="back"
        >
          <View style={styles.cameraOverlay}>
            <View style={styles.scanFrame}>
              <View style={[styles.corner, styles.cornerTL]} />
              <View style={[styles.corner, styles.cornerTR]} />
              <View style={[styles.corner, styles.cornerBL]} />
              <View style={[styles.corner, styles.cornerBR]} />
            </View>
            <Text style={styles.scanHint}>
              Posicione o documento dentro da moldura
            </Text>
          </View>
          <View style={styles.cameraControls}>
            <Pressable
              onPress={handlePickImage}
              style={({ pressed }) => [
                styles.galleryCircle,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Ionicons name="images" size={24} color="#FFFFFF" />
            </Pressable>
            <Pressable
              onPress={handleTakePhoto}
              style={({ pressed }) => [
                styles.captureButton,
                { transform: [{ scale: pressed ? 0.9 : 1 }] },
              ]}
            >
              <View style={styles.captureInner} />
            </Pressable>
            <View style={{ width: 52 }} />
          </View>
        </CameraView>
      ) : (
        <View style={styles.webFallback}>
          <Ionicons name="camera" size={56} color={Colors.silverLight} />
          <Text style={styles.webFallbackTitle}>Câmera indisponível na web</Text>
          <Text style={styles.webFallbackDesc}>
            Use a galeria para selecionar uma foto do documento
          </Text>
          <Pressable
            onPress={handlePickImage}
            style={({ pressed }) => [
              styles.permButton,
              { transform: [{ scale: pressed ? 0.97 : 1 }] },
            ]}
          >
            <Ionicons name="images" size={20} color="#FFFFFF" />
            <Text style={[styles.permButtonText, { marginLeft: 8 }]}>Escolher da Galeria</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: Colors.light.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  loadingText: {
    fontSize: 16,
    fontFamily: "Nunito_500Medium",
    color: Colors.light.textSecondary,
  },
  permTitle: {
    fontSize: 22,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
    marginTop: 16,
  },
  permDesc: {
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.textSecondary,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 24,
    lineHeight: 22,
  },
  permButton: {
    flexDirection: "row",
    backgroundColor: Colors.gold,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  permButtonText: {
    fontSize: 16,
    fontFamily: "Nunito_700Bold",
    color: "#FFFFFF",
  },
  galleryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 16,
    paddingVertical: 10,
  },
  galleryButtonText: {
    fontSize: 15,
    fontFamily: "Nunito_600SemiBold",
    color: Colors.gold,
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scanFrame: {
    width: 300,
    height: 200,
    position: "relative",
  },
  corner: {
    position: "absolute",
    width: 30,
    height: 30,
    borderColor: Colors.gold,
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 8,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: 8,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 8,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 8,
  },
  scanHint: {
    color: "#FFFFFF",
    fontSize: 15,
    fontFamily: "Nunito_600SemiBold",
    marginTop: 24,
    textAlign: "center",
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  cameraControls: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingBottom: 48,
    paddingHorizontal: 32,
  },
  galleryCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  captureButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  captureInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#FFFFFF",
  },
  webFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  webFallbackTitle: {
    fontSize: 18,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
    marginTop: 16,
  },
  webFallbackDesc: {
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.textSecondary,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 24,
  },
  formScrollContent: {
    padding: 16,
  },
  previewContainer: {
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 16,
    position: "relative",
  },
  previewImage: {
    width: "100%",
    height: 200,
    borderRadius: 16,
  },
  retakeButton: {
    position: "absolute",
    bottom: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  retakeText: {
    fontSize: 13,
    fontFamily: "Nunito_600SemiBold",
    color: "#FFFFFF",
  },
  typeSelector: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  typeOption: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: Colors.light.border,
  },
  typeOptionActive: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  typeOptionText: {
    fontSize: 16,
    fontFamily: "Nunito_700Bold",
    color: Colors.silverDark,
  },
  typeOptionTextActive: {
    color: "#FFFFFF",
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  formTitle: {
    fontSize: 18,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
  },
  formHint: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 4,
    marginBottom: 16,
  },
  fieldLabel: {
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.gold,
    borderRadius: 16,
    padding: 18,
    marginTop: 20,
    gap: 10,
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonText: {
    fontSize: 17,
    fontFamily: "Nunito_700Bold",
    color: "#FFFFFF",
  },
});
