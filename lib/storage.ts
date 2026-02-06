import AsyncStorage from "@react-native-async-storage/async-storage";

const KEYS = {
  USER_PROFILE: "copinet_user_profile",
  ORDERS: "copinet_orders",
  SCANNED_DOCS: "copinet_scanned_docs",
  CHAT_MESSAGES: "copinet_chat_messages",
};

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  cpf: string;
  createdAt: string;
}

export interface ScannedDocument {
  id: string;
  type: "rg" | "cnh";
  name: string;
  cpf: string;
  rg: string;
  birthDate: string;
  filiation: string;
  imageUri: string;
  scannedAt: string;
}

export interface Order {
  id: string;
  serviceId: string;
  serviceName: string;
  serviceCategory: string;
  status: "pendente" | "em_andamento" | "pronto" | "entregue" | "cancelado";
  notes: string;
  createdAt: string;
  updatedAt: string;
  estimatedDelivery: string;
  price: number;
  paymentStatus: "aguardando" | "pago";
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: "user" | "support";
  timestamp: string;
}

export async function getUserProfile(): Promise<UserProfile | null> {
  const data = await AsyncStorage.getItem(KEYS.USER_PROFILE);
  return data ? JSON.parse(data) : null;
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(profile));
}

export async function getOrders(): Promise<Order[]> {
  const data = await AsyncStorage.getItem(KEYS.ORDERS);
  return data ? JSON.parse(data) : [];
}

export async function saveOrder(order: Order): Promise<void> {
  const orders = await getOrders();
  const idx = orders.findIndex((o) => o.id === order.id);
  if (idx >= 0) {
    orders[idx] = order;
  } else {
    orders.unshift(order);
  }
  await AsyncStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
}

export async function getScannedDocs(): Promise<ScannedDocument[]> {
  const data = await AsyncStorage.getItem(KEYS.SCANNED_DOCS);
  return data ? JSON.parse(data) : [];
}

export async function saveScannedDoc(doc: ScannedDocument): Promise<void> {
  const docs = await getScannedDocs();
  docs.unshift(doc);
  await AsyncStorage.setItem(KEYS.SCANNED_DOCS, JSON.stringify(docs));
}

export async function deleteScannedDoc(id: string): Promise<void> {
  const docs = await getScannedDocs();
  const filtered = docs.filter((d) => d.id !== id);
  await AsyncStorage.setItem(KEYS.SCANNED_DOCS, JSON.stringify(filtered));
}

export async function getChatMessages(): Promise<ChatMessage[]> {
  const data = await AsyncStorage.getItem(KEYS.CHAT_MESSAGES);
  return data ? JSON.parse(data) : [];
}

export async function saveChatMessage(msg: ChatMessage): Promise<void> {
  const messages = await getChatMessages();
  messages.push(msg);
  await AsyncStorage.setItem(KEYS.CHAT_MESSAGES, JSON.stringify(messages));
}

export async function clearChatMessages(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.CHAT_MESSAGES);
}
