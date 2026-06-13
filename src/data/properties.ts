import { Property } from "../types";

export const PROPERTIES: Property[] = [
  {
    id: "sky-residence",
    name: "MR Sky Residence",
    city: "Porto Alegre, RS",
    address: "Av. Carlos Gomes, Três Figueiras",
    type: "residential",
    status: "Em Obras",
    description: "Arquitetura futurista com pele de vidro e design biofílico elegante. Oferece uma belíssima piscina suspensa de borda infinita aquecida no 28º andar e automação residencial de última geração controlada por inteligência artificial.",
    priceRange: "R$ 3.800.000 a R$ 7.900.000",
    minPrice: 3800000,
    area: "240m² a 450m²",
    bedrooms: 4,
    suites: 4,
    bathrooms: 5,
    garageSpaces: 3,
    highlights: [
      "Piscina aquecida com borda infinita no 28º andar",
      "Pé-direito duplo na sala de estar de 6 metros",
      "Automação residencial completa por comandos de voz",
      "Gerador de energia redundante para 100% do condomínio"
    ],
    imageUrl: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "corporate-center",
    name: "MR Corporate Center",
    city: "São Paulo, SP",
    address: "Av. Brigadeiro Faria Lima, Pinheiros",
    type: "commercial",
    status: "Pronto",
    description: "O expoente máximo para sedes corporativas globais. Edifício inteligente com certificação de eficiência LEED Gold, heliponto homologado, segurança biométrica facial em todos os acessos e infraestrutura para tráfego intenso de dados.",
    priceRange: "Sob consulta (Locação a partir de R$ 140/m²)",
    minPrice: 15000000, // Corporate high value
    area: "500m² a 2.000m²",
    highlights: [
      "Certificado internacional de sustentabilidade LEED Gold",
      "Heliponto executivo homologado ativo",
      "Recepção blindada com controle de acesso por face-id",
      "Lajes moduláveis sem colunas na área central"
    ],
    imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "horizon-view",
    name: "MR Horizon View",
    city: "Rio de Janeiro, RJ",
    address: "Av. Atlântica, Copacabana",
    type: "residential",
    status: "Lançamento",
    description: "Experiência residencial frente ao mar com varandas panorâmicas de 80m² fechadas em cortina de vidro retrátil. Um refúgio sofisticado e seguro com hall privativo e serviços de concierge internacional exclusivos dos condôminos.",
    priceRange: "R$ 4.500.000 a R$ 9.200.000",
    minPrice: 4500000,
    area: "180m² a 320m²",
    bedrooms: 3,
    suites: 3,
    bathrooms: 4,
    garageSpaces: 2,
    highlights: [
      "Vista frontal eterna e exclusiva para o oceano Atlântico",
      "Varanda gourmet integrada com cortina de vidro retrátil",
      "Elevador social privativo com escaneamento biométrico",
      "Serviço VIP de concierge 24 horas"
    ],
    imageUrl: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "green-valley",
    name: "MR Green Valley",
    city: "Curitiba, PR",
    address: "Rua Deputado Heitor Alencar Furtado, Ecoville",
    type: "residential",
    status: "Pronto",
    description: "Mansões ecológicas integradas a um bosque nativo preservado exclusivo. Equipadas com sistemas autônomos de microgeração de energia solar fotovoltaica, reaproveitamento moderno de águas de chuva e guarita blindada armada.",
    priceRange: "R$ 5.200.000 a R$ 8.500.000",
    minPrice: 5200000,
    area: "400m² a 620m²",
    bedrooms: 5,
    suites: 5,
    bathrooms: 6,
    garageSpaces: 4,
    highlights: [
      "Autogeração solar com baterias que garantem autonomia",
      "Bosque privativo preservado de 10.000m²",
      "Piso aquecido em todos os banheiros das suítes",
      "Segurança ostensiva e ronda robótica perimetral"
    ],
    imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"
  }
];
