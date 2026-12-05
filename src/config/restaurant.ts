/**
 * Dados do restaurante. É o primeiro arquivo a editar quando houver dados reais.
 * Valores monetários sempre em CENTAVOS (500 = R$ 5,00) para evitar erro de arredondamento.
 */
export const restaurant = {
  name: 'Sabor & Brasa',
  tagline: 'Comida boa, pedida em poucos toques',
  /** Número que recebe os pedidos, no formato internacional exigido pelo wa.me (55 + DDD + número). */
  whatsappNumber: '5582982039903',
  whatsappDisplay: '(82) 98203-9903',
  deliveryFee: 500,
  deliveryEstimate: '30–45 min',
  /**
   * Horário de funcionamento por dia (0 = domingo), ex.: { 1: ['18:00', '23:00'] }.
   * `null` = horário ainda não informado; o cardápio mostra "Aberto agora".
   */
  openingHours: null as null | Partial<Record<number, [string, string]>>,
};
