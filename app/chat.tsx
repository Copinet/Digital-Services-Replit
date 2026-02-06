import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import * as Crypto from "expo-crypto";
import Colors from "@/constants/colors";
import { getChatMessages, saveChatMessage, ChatMessage } from "@/lib/storage";

const AUTO_REPLIES: Record<string, string> = {
  ola: "Olá! Bem-vindo(a) ao suporte Copinet. Como posso ajudar?",
  horario: "Nossas lojas funcionam de segunda a sexta das 8h às 18h, e sábados das 8h às 13h.",
  preco: "Os preços variam de acordo com o serviço. Acesse a aba Serviços para consultar valores detalhados.",
  pix: "Aceitamos pagamento exclusivamente via Pix. Após criar seu pedido, enviaremos o código para pagamento.",
  documento: "Você pode escanear seus documentos (RG ou CNH) na aba Perfil para agilizar seus pedidos.",
  endereco: "Temos 2 lojas em Cubatão: Centro (R. Marechal Deodoro, 250) e Vila Nova (Av. Nove de Abril, 1500).",
  parceiro: "Parceiros podem se cadastrar em nossas lojas físicas. Trabalhamos com profissionais credenciados para serviços de emissão de documentos.",
};

function getAutoReply(text: string): string {
  const lower = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  for (const [key, reply] of Object.entries(AUTO_REPLIES)) {
    if (lower.includes(key)) return reply;
  }
  if (lower.includes("obrigad")) return "De nada! Estamos sempre à disposição.";
  if (lower.includes("ajud")) return "Claro! Me conte o que você precisa e vou orientar da melhor forma.";
  return "Obrigado pela mensagem! Um atendente responderá em breve. Enquanto isso, você pode explorar nossos serviços na aba Serviços.";
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.sender === "user";
  const time = new Date(message.timestamp);
  const timeStr = time.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <View
      style={[
        styles.bubbleRow,
        { justifyContent: isUser ? "flex-end" : "flex-start" },
      ]}
    >
      {!isUser && (
        <View style={styles.supportAvatar}>
          <Ionicons name="headset" size={16} color={Colors.gold} />
        </View>
      )}
      <View
        style={[
          styles.bubble,
          isUser ? styles.userBubble : styles.supportBubble,
        ]}
      >
        <Text
          style={[
            styles.bubbleText,
            { color: isUser ? "#FFFFFF" : Colors.light.text },
          ]}
        >
          {message.text}
        </Text>
        <Text
          style={[
            styles.bubbleTime,
            { color: isUser ? "rgba(255,255,255,0.7)" : Colors.silverDark },
          ]}
        >
          {timeStr}
        </Text>
      </View>
    </View>
  );
}

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    const load = async () => {
      const saved = await getChatMessages();
      if (saved.length === 0) {
        const welcome: ChatMessage = {
          id: Crypto.randomUUID(),
          text: "Olá! Bem-vindo(a) ao suporte Copinet. Como posso ajudar você hoje?",
          sender: "support",
          timestamp: new Date().toISOString(),
        };
        await saveChatMessage(welcome);
        setMessages([welcome]);
      } else {
        setMessages(saved);
      }
    };
    load();
  }, []);

  const handleSend = async () => {
    if (!inputText.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const userMsg: ChatMessage = {
      id: Crypto.randomUUID(),
      text: inputText.trim(),
      sender: "user",
      timestamp: new Date().toISOString(),
    };

    const currentText = inputText.trim();
    setInputText("");
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    await saveChatMessage(userMsg);

    setTimeout(async () => {
      const reply: ChatMessage = {
        id: Crypto.randomUUID(),
        text: getAutoReply(currentText),
        sender: "support",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, reply]);
      await saveChatMessage(reply);
    }, 1200);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MessageBubble message={item} />}
        contentContainerStyle={styles.messagesList}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({ animated: true })
        }
        ListHeaderComponent={
          <View style={styles.chatHeader}>
            <View style={styles.chatHeaderIcon}>
              <Ionicons name="headset" size={28} color={Colors.gold} />
            </View>
            <Text style={styles.chatHeaderTitle}>Suporte Copinet</Text>
            <Text style={styles.chatHeaderDesc}>
              Tire suas dúvidas sobre nossos serviços
            </Text>
          </View>
        }
      />

      <View style={[styles.inputContainer, { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom || 12 }]}>
        <TextInput
          style={styles.textInput}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Digite sua mensagem..."
          placeholderTextColor={Colors.silverDark}
          multiline
          maxLength={500}
        />
        <Pressable
          onPress={handleSend}
          disabled={!inputText.trim()}
          style={({ pressed }) => [
            styles.sendButton,
            {
              opacity: inputText.trim() ? (pressed ? 0.8 : 1) : 0.4,
            },
          ]}
        >
          <Ionicons name="send" size={20} color="#FFFFFF" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  messagesList: {
    padding: 16,
    paddingBottom: 8,
  },
  chatHeader: {
    alignItems: "center",
    marginBottom: 24,
    paddingVertical: 16,
  },
  chatHeaderIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.gold + "15",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  chatHeaderTitle: {
    fontSize: 18,
    fontFamily: "Nunito_700Bold",
    color: Colors.light.text,
  },
  chatHeaderDesc: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 4,
  },
  bubbleRow: {
    flexDirection: "row",
    marginBottom: 12,
    alignItems: "flex-end",
    gap: 8,
  },
  supportAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.gold + "15",
    alignItems: "center",
    justifyContent: "center",
  },
  bubble: {
    maxWidth: "75%",
    borderRadius: 18,
    padding: 14,
    paddingBottom: 8,
  },
  userBubble: {
    backgroundColor: Colors.gold,
    borderBottomRightRadius: 4,
  },
  supportBubble: {
    backgroundColor: "#FFFFFF",
    borderBottomLeftRadius: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  bubbleText: {
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    lineHeight: 22,
  },
  bubbleTime: {
    fontSize: 11,
    fontFamily: "Nunito_400Regular",
    marginTop: 6,
    alignSelf: "flex-end",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    paddingTop: 10,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    gap: 8,
  },
  textInput: {
    flex: 1,
    backgroundColor: Colors.light.background,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    color: Colors.light.text,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.gold,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
});
