import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  Modal,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import * as Crypto from "expo-crypto";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { File } from "expo-file-system";
import { fetch as expoFetch } from "expo/fetch";
import { router } from "expo-router";
import Colors from "@/constants/colors";
import { saveOrder, Order } from "@/lib/storage";
import { getApiUrl } from "@/lib/query-client";

interface PrintFile {
  id: string;
  uri: string;
  name: string;
  type: "pdf" | "image" | "word";
  mimeType: string;
  size: number;
  pageCount: number;
  colorMode: "pb" | "colorido";
  copies: number;
  paperType: "a4";
  pageRange: string;
  pagesToPrint: number;
  message: string;
  loading: boolean;
}

function getFilePrice(file: PrintFile): number {
  const pricePerPage = file.colorMode === "pb" ? 1.0 : 1.5;
  return file.pagesToPrint * file.copies * pricePerPage;
}

function parsePagesToPrint(range: string, totalPages: number): number {
  if (!range.trim() || range.trim().toLowerCase() === "todas") return totalPages;
  let pages = new Set<number>();
  const parts = range.split(",");
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.includes("-")) {
      const [startStr, endStr] = trimmed.split("-");
      const start = parseInt(startStr.trim(), 10);
      const end = parseInt(endStr.trim(), 10);
      if (!isNaN(start) && !isNaN(end)) {
        for (let i = Math.max(1, start); i <= Math.min(totalPages, end); i++) {
          pages.add(i);
        }
      }
    } else {
      const num = parseInt(trimmed, 10);
      if (!isNaN(num) && num >= 1 && num <= totalPages) {
        pages.add(num);
      }
    }
  }
  return pages.size > 0 ? pages.size : totalPages;
}

async function countPagesViaServer(uri: string, fileName: string): Promise<number> {
  try {
    const formData = new FormData();
    if (Platform.OS === "web") {
      const response = await fetch(uri);
      const blob = await response.blob();
      formData.append("file", blob, fileName);
    } else {
      const file = new File(uri);
      formData.append("file", file as any, fileName);
    }

    const apiUrl = getApiUrl();
    const url = new URL("/api/count-pages", apiUrl);

    const res = await expoFetch(url.toString(), {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      throw new Error("Server error");
    }

    const data = await res.json();
    return data.pageCount || 1;
  } catch (err) {
    console.warn("Page count failed, defaulting to 1:", err);
    return 1;
  }
}

function FileOptionsCard({
  file,
  onUpdate,
  onRemove,
  onPreview,
  index,
}: {
  file: PrintFile;
  onUpdate: (updated: PrintFile) => void;
  onRemove: () => void;
  onPreview: () => void;
  index: number;
}) {
  const price = getFilePrice(file);

  const handleCopiesChange = (text: string) => {
    const num = parseInt(text, 10);
    onUpdate({ ...file, copies: isNaN(num) || num < 1 ? 1 : num });
  };

  const handlePageRangeChange = (text: string) => {
    const pagesToPrint = parsePagesToPrint(text, file.pageCount);
    onUpdate({ ...file, pageRange: text, pagesToPrint });
  };

  return (
    <View style={styles.fileCard}>
      <View style={styles.fileHeader}>
        <View style={styles.fileHeaderLeft}>
          <View
            style={[
              styles.fileTypeIcon,
              {
                backgroundColor:
                  file.type === "pdf"
                    ? "#FF3B3010"
                    : file.type === "word"
                      ? "#2B579A10"
                      : "#007AFF10",
              },
            ]}
          >
            <Ionicons
              name={
                file.type === "pdf"
                  ? "document-text"
                  : file.type === "word"
                    ? "document"
                    : "image"
              }
              size={22}
              color={
                file.type === "pdf"
                  ? "#FF3B30"
                  : file.type === "word"
                    ? "#2B579A"
                    : "#007AFF"
              }
            />
          </View>
          <View style={styles.fileNameContainer}>
            <Text style={styles.fileName} numberOfLines={1}>
              {file.name}
            </Text>
            {file.loading ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 2 }}>
                <ActivityIndicator size="small" color={Colors.gold} />
                <Text style={styles.filePages}>Contando páginas...</Text>
              </View>
            ) : (
              <Text style={styles.filePages}>
                {file.pageCount} {file.pageCount === 1 ? "página" : "páginas"}
                {" · "}
                {(file.size / 1024).toFixed(0)} KB
              </Text>
            )}
          </View>
        </View>
        <View style={styles.fileActions}>
          <Pressable
            onPress={onPreview}
            style={({ pressed }) => [
              styles.iconBtn,
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <Ionicons name="eye-outline" size={20} color={Colors.light.info} />
          </Pressable>
          <Pressable
            onPress={onRemove}
            style={({ pressed }) => [
              styles.iconBtn,
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <Ionicons name="trash-outline" size={20} color={Colors.light.error} />
          </Pressable>
        </View>
      </View>

      <View style={styles.optionSection}>
        <Text style={styles.optionLabel}>Tipo de Impressão</Text>
        <View style={styles.toggleRow}>
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              onUpdate({ ...file, colorMode: "pb" });
            }}
            style={[
              styles.toggleOption,
              file.colorMode === "pb" && styles.toggleOptionActive,
            ]}
          >
            <Ionicons
              name="contrast-outline"
              size={18}
              color={file.colorMode === "pb" ? "#FFFFFF" : Colors.silverDark}
            />
            <Text
              style={[
                styles.toggleText,
                file.colorMode === "pb" && styles.toggleTextActive,
              ]}
            >
              Preto e Branco
            </Text>
            <Text
              style={[
                styles.togglePrice,
                file.colorMode === "pb" && styles.togglePriceActive,
              ]}
            >
              R$ 1,00/pg
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              onUpdate({ ...file, colorMode: "colorido" });
            }}
            style={[
              styles.toggleOption,
              file.colorMode === "colorido" && styles.toggleOptionActiveColor,
            ]}
          >
            <Ionicons
              name="color-palette-outline"
              size={18}
              color={
                file.colorMode === "colorido" ? "#FFFFFF" : Colors.silverDark
              }
            />
            <Text
              style={[
                styles.toggleText,
                file.colorMode === "colorido" && styles.toggleTextActive,
              ]}
            >
              Colorido
            </Text>
            <Text
              style={[
                styles.togglePrice,
                file.colorMode === "colorido" && styles.togglePriceActive,
              ]}
            >
              R$ 1,50/pg
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.optionSection}>
        <Text style={styles.optionLabel}>Quantidade de Cópias</Text>
        <View style={styles.copiesRow}>
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              onUpdate({ ...file, copies: Math.max(1, file.copies - 1) });
            }}
            style={({ pressed }) => [
              styles.copiesBtn,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Ionicons name="remove" size={20} color={Colors.gold} />
          </Pressable>
          <TextInput
            style={styles.copiesInput}
            value={String(file.copies)}
            onChangeText={handleCopiesChange}
            keyboardType="number-pad"
            textAlign="center"
          />
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              onUpdate({ ...file, copies: file.copies + 1 });
            }}
            style={({ pressed }) => [
              styles.copiesBtn,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Ionicons name="add" size={20} color={Colors.gold} />
          </Pressable>
        </View>
      </View>

      <View style={styles.optionSection}>
        <Text style={styles.optionLabel}>Papel</Text>
        <View style={styles.paperBadge}>
          <Ionicons name="document-outline" size={16} color={Colors.silverDark} />
          <Text style={styles.paperText}>Papel Comum A4</Text>
        </View>
      </View>

      {file.pageCount > 1 && (
        <View style={styles.optionSection}>
          <Text style={styles.optionLabel}>
            Páginas para Imprimir ({file.pageCount} disponíveis)
          </Text>
          <TextInput
            style={styles.pageRangeInput}
            value={file.pageRange}
            onChangeText={handlePageRangeChange}
            placeholder="Todas (ex: 1-3, 5, 8-10)"
            placeholderTextColor={Colors.silverDark}
          />
          <Text style={styles.pageRangeHint}>
            {file.pagesToPrint === file.pageCount
              ? `Todas as ${file.pageCount} páginas serão impressas`
              : `${file.pagesToPrint} página${file.pagesToPrint !== 1 ? "s" : ""} selecionada${file.pagesToPrint !== 1 ? "s" : ""}`}
          </Text>
        </View>
      )}

      <View style={styles.optionSection}>
        <Text style={styles.optionLabel}>Mensagem / Orientação (opcional)</Text>
        <TextInput
          style={styles.messageInput}
          value={file.message}
          onChangeText={(t) => onUpdate({ ...file, message: t })}
          placeholder="Ex: arquivo com senha 1234, imprimir frente e verso..."
          placeholderTextColor={Colors.silverDark}
          multiline
          numberOfLines={2}
          maxLength={200}
        />
      </View>

      <View style={styles.filePriceRow}>
        <View>
          <Text style={styles.filePriceLabel}>Subtotal deste arquivo</Text>
          <Text style={styles.filePriceDetail}>
            {file.pagesToPrint} pg x {file.copies} cópia
            {file.copies > 1 ? "s" : ""} x R${" "}
            {file.colorMode === "pb" ? "1,00" : "1,50"}
          </Text>
        </View>
        <Text style={styles.filePriceValue}>
          R$ {price.toFixed(2).replace(".", ",")}
        </Text>
      </View>
    </View>
  );
}

export default function QuickPrintScreen() {
  const [files, setFiles] = useState<PrintFile[]>([]);
  const [previewFile, setPreviewFile] = useState<PrintFile | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const totalPrice = files.reduce((sum, f) => sum + getFilePrice(f), 0);
  const totalPages = files.reduce((sum, f) => sum + f.pagesToPrint * f.copies, 0);

  const getFileType = (name: string, mimeType: string): "pdf" | "word" | "image" => {
    const lower = name.toLowerCase();
    if (mimeType?.includes("pdf") || lower.endsWith(".pdf")) return "pdf";
    if (
      lower.endsWith(".doc") ||
      lower.endsWith(".docx") ||
      mimeType?.includes("msword") ||
      mimeType?.includes("wordprocessingml")
    )
      return "word";
    return "image";
  };

  const handlePickDocuments = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          "application/pdf",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "image/*",
        ],
        multiple: true,
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      const newFiles: PrintFile[] = result.assets.map((asset) => {
        const fileType = getFileType(asset.name || "", asset.mimeType || "");
        return {
          id: Crypto.randomUUID(),
          uri: asset.uri,
          name: asset.name || "Arquivo",
          type: fileType,
          mimeType: asset.mimeType || "",
          size: asset.size || 0,
          pageCount: 1,
          colorMode: "pb" as const,
          copies: 1,
          paperType: "a4" as const,
          pageRange: "",
          pagesToPrint: 1,
          message: "",
          loading: fileType !== "image",
        };
      });

      setFiles((prev) => [...prev, ...newFiles]);

      for (const file of newFiles) {
        if (file.type !== "image") {
          const pageCount = await countPagesViaServer(file.uri, file.name);
          setFiles((prev) =>
            prev.map((f) =>
              f.id === file.id
                ? { ...f, pageCount, pagesToPrint: pageCount, loading: false }
                : f
            )
          );
        }
      }
    } catch (err) {
      Alert.alert("Erro", "Não foi possível selecionar o arquivo.");
    }
  };

  const handlePickImages = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        quality: 0.9,
      });

      if (result.canceled) return;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      const newFiles: PrintFile[] = result.assets.map((asset) => ({
        id: Crypto.randomUUID(),
        uri: asset.uri,
        name: asset.fileName || `Imagem_${Date.now()}`,
        type: "image" as const,
        mimeType: asset.mimeType || "image/jpeg",
        size: asset.fileSize || 0,
        pageCount: 1,
        colorMode: "pb" as const,
        copies: 1,
        paperType: "a4" as const,
        pageRange: "",
        pagesToPrint: 1,
        message: "",
        loading: false,
      }));

      setFiles((prev) => [...prev, ...newFiles]);
    } catch (err) {
      Alert.alert("Erro", "Não foi possível selecionar as imagens.");
    }
  };

  const handleUpdateFile = (updated: PrintFile) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === updated.id ? updated : f))
    );
  };

  const handleRemoveFile = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSubmitOrder = async () => {
    if (files.length === 0) {
      Alert.alert("Atenção", "Adicione pelo menos um arquivo para imprimir.");
      return;
    }

    setSubmitting(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const filesSummary = files
      .map(
        (f) =>
          `${f.name} (${f.pagesToPrint}pg, ${f.copies}x, ${f.colorMode === "pb" ? "P&B" : "Colorido"}${f.message ? `, Obs: ${f.message}` : ""})`
      )
      .join("\n");

    const order: Order = {
      id: Crypto.randomUUID(),
      serviceId: "impressao_rapida",
      serviceName: `Impressão Rápida (${files.length} arquivo${files.length > 1 ? "s" : ""})`,
      serviceCategory: "Cópias e Impressões",
      status: "pendente",
      notes: filesSummary,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      estimatedDelivery: "15 minutos",
      price: totalPrice,
      paymentStatus: "aguardando",
    };

    await saveOrder(order);
    setSubmitting(false);

    Alert.alert(
      "Pedido Enviado!",
      `Seu pedido de impressão com ${files.length} arquivo${files.length > 1 ? "s" : ""} (${totalPages} páginas, R$ ${totalPrice.toFixed(2).replace(".", ",")}) foi registrado. Acompanhe na aba Pedidos.`,
      [
        {
          text: "Ver Pedidos",
          onPress: () => router.replace("/(tabs)/orders" as any),
        },
        { text: "OK", onPress: () => router.back() },
      ]
    );
  };

  const handleUpdatePageCount = (file: PrintFile, newCount: string) => {
    const count = parseInt(newCount, 10);
    if (!isNaN(count) && count >= 1) {
      const pagesToPrint = file.pageRange
        ? parsePagesToPrint(file.pageRange, count)
        : count;
      handleUpdateFile({ ...file, pageCount: count, pagesToPrint });
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View style={styles.heroIconWrap}>
            <Ionicons name="print" size={36} color={Colors.gold} />
          </View>
          <Text style={styles.heroTitle}>Impressão Rápida</Text>
          <Text style={styles.heroDesc}>
            Envie PDFs, Word ou imagens, configure e retire na loja
          </Text>
        </View>

        <View style={styles.uploadSection}>
          <Text style={styles.uploadTitle}>Adicionar Arquivos</Text>
          <View style={styles.uploadButtons}>
            <Pressable
              onPress={handlePickDocuments}
              style={({ pressed }) => [
                styles.uploadBtn,
                { transform: [{ scale: pressed ? 0.96 : 1 }] },
              ]}
            >
              <View style={styles.uploadBtnIcon}>
                <Ionicons name="document-attach" size={26} color={Colors.gold} />
              </View>
              <Text style={styles.uploadBtnLabel}>PDF, Word{"\n"}ou Documento</Text>
            </Pressable>
            <Pressable
              onPress={handlePickImages}
              style={({ pressed }) => [
                styles.uploadBtn,
                { transform: [{ scale: pressed ? 0.96 : 1 }] },
              ]}
            >
              <View style={styles.uploadBtnIcon}>
                <Ionicons name="images" size={26} color={Colors.light.info} />
              </View>
              <Text style={styles.uploadBtnLabel}>Imagens{"\n"}da Galeria</Text>
            </Pressable>
          </View>
        </View>

        {files.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="cloud-upload-outline" size={48} color={Colors.silverLight} />
            <Text style={styles.emptyTitle}>Nenhum arquivo adicionado</Text>
            <Text style={styles.emptyDesc}>
              Toque nos botões acima para selecionar PDFs, Word ou imagens do seu dispositivo
            </Text>
          </View>
        )}

        {files.map((file, index) => (
          <View key={file.id}>
            <View style={styles.fileNumber}>
              <Text style={styles.fileNumberText}>
                Arquivo {index + 1} de {files.length}
              </Text>
            </View>

            {(file.type === "pdf" || file.type === "word") && !file.loading && (
              <View style={styles.pageCountEdit}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={16}
                  color={Colors.light.success}
                />
                <Text style={styles.pageCountEditText}>
                  {file.pageCount} {file.pageCount === 1 ? "página detectada" : "páginas detectadas"}. Corrija se necessário:
                </Text>
                <TextInput
                  style={styles.pageCountInput}
                  value={String(file.pageCount)}
                  onChangeText={(t) => handleUpdatePageCount(file, t)}
                  keyboardType="number-pad"
                  textAlign="center"
                />
              </View>
            )}

            <FileOptionsCard
              file={file}
              onUpdate={handleUpdateFile}
              onRemove={() => handleRemoveFile(file.id)}
              onPreview={() => setPreviewFile(file)}
              index={index}
            />
          </View>
        ))}

        {files.length > 0 && (
          <View style={styles.totalCard}>
            <Text style={styles.totalTitle}>Resumo do Pedido</Text>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Arquivos</Text>
              <Text style={styles.totalValue}>{files.length}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total de Páginas</Text>
              <Text style={styles.totalValue}>{totalPages}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Papel</Text>
              <Text style={styles.totalValue}>Comum A4</Text>
            </View>
            <View style={styles.totalDivider} />
            <View style={styles.totalRow}>
              <Text style={styles.totalPriceLabel}>Total</Text>
              <Text style={styles.totalPriceValue}>
                R$ {totalPrice.toFixed(2).replace(".", ",")}
              </Text>
            </View>
            <View style={styles.pixInfo}>
              <Ionicons name="wallet-outline" size={16} color={Colors.light.success} />
              <Text style={styles.pixInfoText}>Pagamento via Pix</Text>
            </View>

            <Pressable
              onPress={handleSubmitOrder}
              disabled={submitting}
              style={({ pressed }) => [
                styles.submitBtn,
                {
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                  opacity: submitting ? 0.6 : 1,
                },
              ]}
            >
              <Ionicons name="send" size={20} color="#FFFFFF" />
              <Text style={styles.submitBtnText}>
                {submitting ? "Enviando..." : "Enviar Pedido de Impressão"}
              </Text>
            </Pressable>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal
        visible={previewFile !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setPreviewFile(null)}
      >
        <View style={styles.previewOverlay}>
          <View style={styles.previewContainer}>
            <View style={styles.previewHeader}>
              <Text style={styles.previewTitle} numberOfLines={1}>
                {previewFile?.name}
              </Text>
              <Pressable
                onPress={() => setPreviewFile(null)}
                style={({ pressed }) => [
                  styles.previewCloseBtn,
                  { opacity: pressed ? 0.6 : 1 },
                ]}
              >
                <Ionicons name="close" size={24} color={Colors.light.text} />
              </Pressable>
            </View>

            <View style={styles.previewBody}>
              {previewFile?.type === "image" ? (
                <Image
                  source={{ uri: previewFile.uri }}
                  style={styles.previewImage}
                  contentFit="contain"
                />
              ) : (
                <View style={styles.pdfPreview}>
                  <Ionicons
                    name={previewFile?.type === "word" ? "document" : "document-text"}
                    size={64}
                    color={previewFile?.type === "word" ? "#2B579A" : Colors.silverLight}
                  />
                  <Text style={styles.pdfPreviewTitle}>
                    {previewFile?.name}
                  </Text>
                  <Text style={styles.pdfPreviewInfo}>
                    {previewFile?.pageCount} página
                    {(previewFile?.pageCount || 0) > 1 ? "s" : ""}
                    {" · "}
                    {((previewFile?.size || 0) / 1024).toFixed(0)} KB
                  </Text>
                  <View style={styles.pdfPreviewDetails}>
                    <View style={styles.pdfDetailRow}>
                      <Ionicons
                        name={
                          previewFile?.colorMode === "pb"
                            ? "contrast-outline"
                            : "color-palette-outline"
                        }
                        size={18}
                        color={Colors.silverDark}
                      />
                      <Text style={styles.pdfDetailText}>
                        {previewFile?.colorMode === "pb"
                          ? "Preto e Branco"
                          : "Colorido"}
                      </Text>
                    </View>
                    <View style={styles.pdfDetailRow}>
                      <Ionicons
                        name="copy-outline"
                        size={18}
                        color={Colors.silverDark}
                      />
                      <Text style={styles.pdfDetailText}>
                        {previewFile?.copies} cópia
                        {(previewFile?.copies || 0) > 1 ? "s" : ""}
                      </Text>
                    </View>
                    <View style={styles.pdfDetailRow}>
                      <Ionicons
                        name="document-outline"
                        size={18}
                        color={Colors.silverDark}
                      />
                      <Text style={styles.pdfDetailText}>
                        {previewFile?.pagesToPrint} pg a imprimir
                      </Text>
                    </View>
                    {previewFile?.message ? (
                      <View style={styles.pdfDetailRow}>
                        <Ionicons
                          name="chatbubble-outline"
                          size={18}
                          color={Colors.silverDark}
                        />
                        <Text style={styles.pdfDetailText}>
                          {previewFile.message}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              )}
            </View>

            {previewFile?.type === "image" && (
              <View style={styles.previewFooter}>
                <View style={styles.previewInfoRow}>
                  <Text style={styles.previewInfoLabel}>Modo:</Text>
                  <Text style={styles.previewInfoValue}>
                    {previewFile.colorMode === "pb"
                      ? "Preto e Branco"
                      : "Colorido"}
                  </Text>
                </View>
                <View style={styles.previewInfoRow}>
                  <Text style={styles.previewInfoLabel}>Cópias:</Text>
                  <Text style={styles.previewInfoValue}>
                    {previewFile.copies}
                  </Text>
                </View>
                <View style={styles.previewInfoRow}>
                  <Text style={styles.previewInfoLabel}>Subtotal:</Text>
                  <Text style={[styles.previewInfoValue, { color: Colors.gold }]}>
                    R$ {getFilePrice(previewFile).toFixed(2).replace(".", ",")}
                  </Text>
                </View>
                {previewFile.message ? (
                  <View style={styles.previewInfoRow}>
                    <Text style={styles.previewInfoLabel}>Obs:</Text>
                    <Text style={styles.previewInfoValue}>
                      {previewFile.message}
                    </Text>
                  </View>
                ) : null}
              </View>
            )}
          </View>
        </View>
      </Modal>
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
  heroCard: {
    alignItems: "center",
    backgroundColor: Colors.charcoal,
    borderRadius: 20,
    padding: 28,
    marginBottom: 20,
  },
  heroIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.gold + "20",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  heroTitle: {
    fontSize: 24,
    fontFamily: "Nunito_800ExtraBold",
    color: "#FFFFFF",
  },
  heroDesc: {
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
    color: Colors.silverLight,
    textAlign: "center",
    marginTop: 6,
  },
  uploadSection: {
    marginBottom: 16,
  },
  uploadTitle: {
    fontSize: 18,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
    marginBottom: 12,
  },
  uploadButtons: {
    flexDirection: "row",
    gap: 12,
  },
  uploadBtn: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    borderWidth: 2,
    borderColor: Colors.light.border,
    borderStyle: "dashed" as any,
    gap: 10,
  },
  uploadBtnIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: Colors.light.background,
    alignItems: "center",
    justifyContent: "center",
  },
  uploadBtnLabel: {
    fontSize: 13,
    fontFamily: "Nunito_600SemiBold",
    color: Colors.light.text,
    textAlign: "center",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
    marginTop: 14,
  },
  emptyDesc: {
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.textSecondary,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 20,
  },
  fileNumber: {
    marginTop: 12,
    marginBottom: 6,
  },
  fileNumberText: {
    fontSize: 13,
    fontFamily: "Nunito_700Bold",
    color: Colors.gold,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
  },
  pageCountEdit: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.light.info + "10",
    padding: 10,
    borderRadius: 10,
    marginBottom: 6,
  },
  pageCountEditText: {
    fontSize: 12,
    fontFamily: "Nunito_500Medium",
    color: Colors.light.info,
    flex: 1,
  },
  pageCountInput: {
    width: 52,
    height: 32,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.light.info,
    fontSize: 14,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
  },
  fileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  fileHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  fileHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 10,
  },
  fileTypeIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  fileNameContainer: {
    flex: 1,
  },
  fileName: {
    fontSize: 15,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
  },
  filePages: {
    fontSize: 12,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  fileActions: {
    flexDirection: "row",
    gap: 4,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  optionSection: {
    marginBottom: 14,
  },
  optionLabel: {
    fontSize: 14,
    fontFamily: "Nunito_600SemiBold",
    color: Colors.light.text,
    marginBottom: 8,
  },
  toggleRow: {
    flexDirection: "row",
    gap: 8,
  },
  toggleOption: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: Colors.light.background,
    borderWidth: 2,
    borderColor: Colors.light.border,
    gap: 4,
  },
  toggleOptionActive: {
    backgroundColor: Colors.charcoal,
    borderColor: Colors.charcoal,
  },
  toggleOptionActiveColor: {
    backgroundColor: Colors.light.info,
    borderColor: Colors.light.info,
  },
  toggleText: {
    fontSize: 13,
    fontFamily: "Nunito_600SemiBold",
    color: Colors.light.text,
  },
  toggleTextActive: {
    color: "#FFFFFF",
  },
  togglePrice: {
    fontSize: 11,
    fontFamily: "Nunito_500Medium",
    color: Colors.silverDark,
  },
  togglePriceActive: {
    color: "rgba(255,255,255,0.7)",
  },
  copiesRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  copiesBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.gold + "15",
    alignItems: "center",
    justifyContent: "center",
  },
  copiesInput: {
    width: 60,
    height: 40,
    backgroundColor: Colors.light.background,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.light.border,
    fontSize: 18,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
  },
  paperBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.light.background,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.light.border,
    alignSelf: "flex-start",
  },
  paperText: {
    fontSize: 14,
    fontFamily: "Nunito_500Medium",
    color: Colors.light.text,
  },
  pageRangeInput: {
    backgroundColor: Colors.light.background,
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.text,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  pageRangeHint: {
    fontSize: 12,
    fontFamily: "Nunito_500Medium",
    color: Colors.light.info,
    marginTop: 6,
  },
  messageInput: {
    backgroundColor: Colors.light.background,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.text,
    borderWidth: 1,
    borderColor: Colors.light.border,
    minHeight: 60,
    textAlignVertical: "top",
  },
  filePriceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: Colors.gold + "08",
    borderRadius: 12,
    padding: 14,
    marginTop: 4,
  },
  filePriceLabel: {
    fontSize: 13,
    fontFamily: "Nunito_600SemiBold",
    color: Colors.light.text,
  },
  filePriceDetail: {
    fontSize: 11,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  filePriceValue: {
    fontSize: 18,
    fontFamily: "Nunito_800ExtraBold",
    color: Colors.gold,
  },
  totalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    marginTop: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  totalTitle: {
    fontSize: 18,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
    marginBottom: 14,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  totalLabel: {
    fontSize: 14,
    fontFamily: "Nunito_500Medium",
    color: Colors.light.textSecondary,
  },
  totalValue: {
    fontSize: 14,
    fontFamily: "Nunito_600SemiBold",
    color: Colors.light.text,
  },
  totalDivider: {
    height: 1,
    backgroundColor: Colors.light.border,
    marginVertical: 8,
  },
  totalPriceLabel: {
    fontSize: 17,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
  },
  totalPriceValue: {
    fontSize: 24,
    fontFamily: "Nunito_800ExtraBold",
    color: Colors.gold,
  },
  pixInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
    marginBottom: 16,
  },
  pixInfoText: {
    fontSize: 13,
    fontFamily: "Nunito_500Medium",
    color: Colors.light.success,
  },
  submitBtn: {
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
  submitBtnText: {
    fontSize: 17,
    fontFamily: "Nunito_700Bold",
    color: "#FFFFFF",
  },
  previewOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  previewContainer: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "85%",
  },
  previewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  previewTitle: {
    fontSize: 17,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
    flex: 1,
    marginRight: 12,
  },
  previewCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.background,
    alignItems: "center",
    justifyContent: "center",
  },
  previewBody: {
    minHeight: 300,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  previewImage: {
    width: "100%",
    height: 350,
    borderRadius: 12,
  },
  pdfPreview: {
    alignItems: "center",
    paddingVertical: 20,
  },
  pdfPreviewTitle: {
    fontSize: 17,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
    marginTop: 16,
    textAlign: "center",
  },
  pdfPreviewInfo: {
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 6,
  },
  pdfPreviewDetails: {
    marginTop: 20,
    gap: 10,
    alignSelf: "stretch",
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 16,
  },
  pdfDetailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  pdfDetailText: {
    fontSize: 14,
    fontFamily: "Nunito_500Medium",
    color: Colors.light.text,
    flex: 1,
  },
  previewFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    gap: 8,
  },
  previewInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  previewInfoLabel: {
    fontSize: 14,
    fontFamily: "Nunito_500Medium",
    color: Colors.light.textSecondary,
  },
  previewInfoValue: {
    fontSize: 14,
    fontFamily: "Nunito_600SemiBold",
    color: Colors.light.text,
  },
});
