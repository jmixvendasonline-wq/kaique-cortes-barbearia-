/* ==========================================================================
   KAIQUE CORTES — dados da barbearia
   Este é o único arquivo que precisa ser editado para trocar telefone,
   serviços, preços e horários. Preços, horários e contatos ainda dependem de validação com o Kaique.
   ========================================================================== */
window.KC = {
  nome: "Kaique Cortes",
  cidade: "Extrema/MG",
  fuso: "America/Sao_Paulo",

  endereco: {
    linha1: "R. Santa Rita, 27",
    linha2: "Centro, Extrema/MG",
    cep: "37640-082",
    // Rota no Google Maps (abre o app no celular)
    rota: "https://www.google.com/maps/dir/?api=1&destination=R.+Santa+Rita%2C+27+-+Centro%2C+Extrema+-+MG%2C+37640-082",
    mapaEmbed: "https://www.google.com/maps?q=R.+Santa+Rita%2C+27+-+Centro%2C+Extrema+-+MG%2C+37640-082&output=embed"
  },

  contato: {
    telefone: "(35) 99127-9457",            // fonte: perfil no Google
    telefoneLink: "tel:+5535991279457",
    whatsapp: "5535984215385",              // fonte: Linktree do Kaique
    whatsappExibicao: "(35) 98421-5385",
    instagram: "kaiq.uecortes",             // fonte: Linktree do Kaique
    agendaOficial: "https://online.maapp.com.br/Maodeouroo" // MinhaAgenda (Barbearia Mão de Ouro)
  },

  /* Expediente — fonte: agenda oficial (MinhaAgenda), consultada em 11/12/2026.
     Sexta fecha 19h30 conforme o perfil do Kaique no Google (a agenda mostra 20h).
     Índice 0 = domingo. Cada dia é uma lista de turnos [abre, fecha]. */
  expediente: [
    [],                                         // domingo
    [],                                         // segunda
    [["09:00", "12:00"], ["13:00", "18:00"]],   // terça
    [["09:00", "12:00"], ["13:00", "20:00"]],   // quarta
    [["09:00", "12:00"], ["13:00", "18:30"]],   // quinta
    [["08:00", "12:00"], ["13:00", "19:30"]],   // sexta
    [["09:00", "12:00"], ["13:00", "15:00"]]    // sábado
  ],

  agenda: {
    intervaloMin: 20,        // grade de horários da agenda oficial
    antecedenciaMin: 30,     // antecedência mínima
    diasAdiante: 120         // janela máxima de agendamento
  },

  /* Serviços — fonte: agenda oficial, consultada em 11/12/2026.
     destaque + foto: aparecem como cartões com imagem na primeira etapa do agendamento. */
  servicos: [
    { id: "corte",       grupo: "Cabelo e barba", nome: "Corte de cabelo",        min: 40,  preco: 60,  destaque: true, foto: "assets/servico-corte.webp" },
    { id: "barba",       grupo: "Cabelo e barba", nome: "Barba",                  min: 25,  preco: 50,  destaque: true, foto: "assets/servico-barba.webp" },
    { id: "combo",       grupo: "Cabelo e barba", nome: "Combo: cabelo e barba",  min: 80,  preco: 120, destaque: true, foto: "assets/servico-combo.webp" },
    { id: "sobrancelha", grupo: "Complementos",   nome: "Sobrancelha",            min: 10,  preco: 10 },
    { id: "penteado",    grupo: "Complementos",   nome: "Penteado",               min: 20,  preco: 40 },
    { id: "luzes",       grupo: "Cor e química",  nome: "Luzes",                  min: 75,  preco: 150 },
    { id: "platinado",   grupo: "Cor e química",  nome: "Platinado (nevou)",      min: 105, preco: 180, aPartirDe: true },
    { id: "progressiva", grupo: "Cor e química",  nome: "Progressiva",            min: 60,  preco: 120 },
    { id: "pigmentacao", grupo: "Cor e química",  nome: "Pigmentação e preenchimento capilar", min: 40, preco: 80 },
    { id: "tratamento",  grupo: "Cuidados",       nome: "Tratamento capilar",     min: 30,  preco: 80 },
    { id: "pele-mascara",grupo: "Cuidados",       nome: "Limpeza de pele com máscara", min: 30, preco: 50 },
    { id: "pele-ozonio", grupo: "Cuidados",       nome: "Limpeza de pele com ozônio",  min: 35, preco: 100 }
  ]
};
