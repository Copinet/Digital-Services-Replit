export interface ServiceCategory {
  id: string;
  name: string;
  icon: string;
  iconFamily: "Ionicons" | "MaterialIcons" | "MaterialCommunityIcons" | "Feather";
  description: string;
  color: string;
}

export interface Service {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  estimatedTime: string;
  icon: string;
  iconFamily: "Ionicons" | "MaterialIcons" | "MaterialCommunityIcons" | "Feather";
  requiresDocument: boolean;
  isPartner: boolean;
}

export const serviceCategories: ServiceCategory[] = [
  {
    id: "documentos",
    name: "Documentos",
    icon: "document-text",
    iconFamily: "Ionicons",
    description: "Emissão e cópias de documentos",
    color: "#C8A951",
  },
  {
    id: "copias",
    name: "Cópias e Impressões",
    icon: "print",
    iconFamily: "Ionicons",
    description: "Impressão, cópia e digitalização",
    color: "#A8B0B8",
  },
  {
    id: "graficos",
    name: "Serviços Gráficos",
    icon: "color-palette",
    iconFamily: "Ionicons",
    description: "Design, cartões, banners e mais",
    color: "#34C759",
  },
  {
    id: "fazemos",
    name: "Fazemos pra Você",
    icon: "hand-left",
    iconFamily: "Ionicons",
    description: "Certidões e documentos oficiais via parceiros",
    color: "#007AFF",
  },
];

export const services: Service[] = [
  {
    id: "copia_pb",
    categoryId: "copias",
    name: "Cópia Preto e Branco",
    description: "Cópia simples em preto e branco, tamanho A4",
    price: 0.30,
    estimatedTime: "5 minutos",
    icon: "copy",
    iconFamily: "Ionicons",
    requiresDocument: false,
    isPartner: false,
  },
  {
    id: "copia_color",
    categoryId: "copias",
    name: "Cópia Colorida",
    description: "Cópia colorida de alta qualidade, tamanho A4",
    price: 1.50,
    estimatedTime: "5 minutos",
    icon: "copy",
    iconFamily: "Ionicons",
    requiresDocument: false,
    isPartner: false,
  },
  {
    id: "impressao_doc",
    categoryId: "copias",
    name: "Impressão de Documento",
    description: "Impressão de arquivo digital em papel A4",
    price: 1.00,
    estimatedTime: "10 minutos",
    icon: "print",
    iconFamily: "Ionicons",
    requiresDocument: false,
    isPartner: false,
  },
  {
    id: "digitalizacao",
    categoryId: "copias",
    name: "Digitalização",
    description: "Digitalização de documento com envio por e-mail ou WhatsApp",
    price: 2.00,
    estimatedTime: "10 minutos",
    icon: "scan",
    iconFamily: "Ionicons",
    requiresDocument: false,
    isPartner: false,
  },
  {
    id: "foto_3x4",
    categoryId: "documentos",
    name: "Foto 3x4",
    description: "Foto para documentos no padrão oficial",
    price: 15.00,
    estimatedTime: "15 minutos",
    icon: "camera",
    iconFamily: "Ionicons",
    requiresDocument: false,
    isPartner: false,
  },
  {
    id: "plastificacao",
    categoryId: "documentos",
    name: "Plastificação",
    description: "Plastificação de documentos tamanho A4 ou menor",
    price: 5.00,
    estimatedTime: "10 minutos",
    icon: "layers",
    iconFamily: "Ionicons",
    requiresDocument: false,
    isPartner: false,
  },
  {
    id: "encadernacao",
    categoryId: "documentos",
    name: "Encadernação",
    description: "Encadernação espiral com capa e contracapa",
    price: 8.00,
    estimatedTime: "20 minutos",
    icon: "book",
    iconFamily: "Ionicons",
    requiresDocument: false,
    isPartner: false,
  },
  {
    id: "autenticacao",
    categoryId: "documentos",
    name: "Cópia Autenticada",
    description: "Cópia com autenticação em cartório",
    price: 12.00,
    estimatedTime: "1 dia útil",
    icon: "shield-checkmark",
    iconFamily: "Ionicons",
    requiresDocument: true,
    isPartner: true,
  },
  {
    id: "cartao_visita",
    categoryId: "graficos",
    name: "Cartão de Visita",
    description: "Design e impressão de 100 cartões de visita",
    price: 45.00,
    estimatedTime: "3 dias úteis",
    icon: "card",
    iconFamily: "Ionicons",
    requiresDocument: false,
    isPartner: false,
  },
  {
    id: "banner",
    categoryId: "graficos",
    name: "Banner / Faixa",
    description: "Criação e impressão de banner personalizado",
    price: 80.00,
    estimatedTime: "5 dias úteis",
    icon: "flag",
    iconFamily: "Ionicons",
    requiresDocument: false,
    isPartner: false,
  },
  {
    id: "convite",
    categoryId: "graficos",
    name: "Convites Personalizados",
    description: "Design e impressão de convites para eventos",
    price: 35.00,
    estimatedTime: "3 dias úteis",
    icon: "mail",
    iconFamily: "Ionicons",
    requiresDocument: false,
    isPartner: false,
  },
  {
    id: "adesivo",
    categoryId: "graficos",
    name: "Adesivos",
    description: "Impressão de adesivos personalizados",
    price: 25.00,
    estimatedTime: "3 dias úteis",
    icon: "pricetag",
    iconFamily: "Ionicons",
    requiresDocument: false,
    isPartner: false,
  },
  {
    id: "certidao_nascimento",
    categoryId: "fazemos",
    name: "Certidão de Nascimento",
    description: "Emissão de 2ª via de certidão de nascimento",
    price: 65.00,
    estimatedTime: "5 a 10 dias úteis",
    icon: "person",
    iconFamily: "Ionicons",
    requiresDocument: true,
    isPartner: true,
  },
  {
    id: "certidao_casamento",
    categoryId: "fazemos",
    name: "Certidão de Casamento",
    description: "Emissão de 2ª via de certidão de casamento",
    price: 65.00,
    estimatedTime: "5 a 10 dias úteis",
    icon: "heart",
    iconFamily: "Ionicons",
    requiresDocument: true,
    isPartner: true,
  },
  {
    id: "certidao_obito",
    categoryId: "fazemos",
    name: "Certidão de Óbito",
    description: "Emissão de 2ª via de certidão de óbito",
    price: 65.00,
    estimatedTime: "5 a 10 dias úteis",
    icon: "document",
    iconFamily: "Ionicons",
    requiresDocument: true,
    isPartner: true,
  },
  {
    id: "certidao_negativa",
    categoryId: "fazemos",
    name: "Certidão Negativa de Débitos",
    description: "Emissão de certidão negativa junto à Receita Federal",
    price: 40.00,
    estimatedTime: "3 a 5 dias úteis",
    icon: "checkmark-circle",
    iconFamily: "Ionicons",
    requiresDocument: true,
    isPartner: true,
  },
  {
    id: "declaracao_ir",
    categoryId: "fazemos",
    name: "Declaração de Imposto de Renda",
    description: "Preenchimento e envio da declaração de IR",
    price: 120.00,
    estimatedTime: "2 a 5 dias úteis",
    icon: "calculator",
    iconFamily: "Ionicons",
    requiresDocument: true,
    isPartner: true,
  },
  {
    id: "consulta_cpf",
    categoryId: "fazemos",
    name: "Consulta e Regularização de CPF",
    description: "Consulta de situação cadastral e regularização",
    price: 25.00,
    estimatedTime: "1 a 3 dias úteis",
    icon: "search",
    iconFamily: "Ionicons",
    requiresDocument: true,
    isPartner: true,
  },
];

export interface StoreLocation {
  id: string;
  name: string;
  address: string;
  phone: string;
  hours: string;
  latitude: number;
  longitude: number;
  isOwn: boolean;
}

export const storeLocations: StoreLocation[] = [
  {
    id: "loja1",
    name: "Copinet Centro",
    address: "Rua Marechal Deodoro, 250 - Centro, Cubatão - SP",
    phone: "(13) 3361-0000",
    hours: "Seg-Sex: 8h às 18h | Sáb: 8h às 13h",
    latitude: -23.8953,
    longitude: -46.4253,
    isOwn: true,
  },
  {
    id: "loja2",
    name: "Copinet Vila Nova",
    address: "Av. Nove de Abril, 1500 - Vila Nova, Cubatão - SP",
    phone: "(13) 3361-1111",
    hours: "Seg-Sex: 8h às 18h | Sáb: 8h às 13h",
    latitude: -23.8883,
    longitude: -46.4183,
    isOwn: true,
  },
];
