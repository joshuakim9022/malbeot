// Built-in content. Everything here is public: never add names, phone numbers or addresses.

// Each phrase is [Korean, English, Brazilian Portuguese]. A fourth item replaces the Korean and English
// wording when Portuguese is chosen.
export const CATEGORIES = [
  {
    id: 'hospital', name: '병원', nameEn: 'Doctor', icon: 'hospital',
    phrases: [
      ['예약하고 왔어요.', 'I have an appointment.', 'Tenho uma consulta marcada.'],
      ['예약을 하고 싶어요.', 'I would like to make an appointment.', 'Gostaria de marcar uma consulta.'],
      ['한국어 통역이 필요해요.', 'I need a Korean interpreter, please.', 'Preciso de um intérprete de coreano, por favor.'],
      ['여기가 아파요.', 'It hurts here.', 'Dói aqui.'],
      ['어지러워요.', 'I feel dizzy.', 'Estou com tontura.'],
      ['열이 나요.', 'I have a fever.', 'Estou com febre.'],
      ['어제부터 아팠어요.', 'It has been hurting since yesterday.', 'Está doendo desde ontem.'],
      ['종이에 써 주세요.', 'Please write it down for me.', 'Por favor, escreva para mim.'],
    ],
  },
  {
    id: 'pharmacy', name: '약국', nameEn: 'Pharmacy', icon: 'pill',
    phrases: [
      ['처방약을 찾으러 왔어요.', 'I am here to pick up my prescription.', 'Vim retirar o remédio da minha receita.'],
      ['이 약을 다시 받고 싶어요.', 'I would like to refill this prescription.', 'Gostaria de renovar esta receita.'],
      ['하루에 몇 번 먹어요?', 'How many times a day do I take this?', 'Quantas vezes por dia devo tomar este remédio?'],
      ['식사 전에 먹어요, 후에 먹어요?', 'Do I take this before or after meals?', 'Devo tomar antes ou depois das refeições?'],
      ['지금 먹는 약과 같이 먹어도 돼요?', 'Is it safe to take this with my other medicines?', 'Posso tomar junto com os meus outros remédios?'],
      ['약 알레르기가 있어요.', 'I am allergic to some medicines.', 'Tenho alergia a alguns remédios.'],
      ['부작용이 있나요?', 'Are there any side effects?', 'Tem efeitos colaterais?'],
    ],
  },
  {
    id: 'shopping', name: '장보기', nameEn: 'Shopping', icon: 'cart',
    phrases: [
      ['이거 어디에 있어요?', 'Where can I find this?', 'Onde encontro isto?'],
      ['얼마예요?', 'How much is this?', 'Quanto custa?'],
      ['이거 세일하는 거예요?', 'Is this on sale?', 'Isto está em promoção?'],
      ['카드로 낼게요.', 'I will pay by card.', 'Vou pagar com cartão.'],
      ['봉투 하나 주세요.', 'Can I have a bag, please?', 'Pode me dar uma sacola, por favor?'],
      ['영수증 주세요.', 'Can I have the receipt, please?', 'Pode me dar o recibo, por favor?'],
      ['환불하고 싶어요.', 'I would like to return this.', 'Gostaria de devolver isto.'],
    ],
  },
  {
    id: 'transport', name: '길 찾기', nameEn: 'Directions', icon: 'bus',
    phrases: [
      ['여기에 어떻게 가요?', 'How do I get here?', 'Como faço para chegar aqui?'],
      ['이 버스가 여기로 가요?', 'Does this bus go here?', 'Este ônibus vai para este lugar?'],
      ['어디에서 내려요?', 'Where should I get off?', 'Onde devo descer?'],
      ['내릴 때 알려 주세요.', 'Please tell me when to get off.', 'Por favor, me avise quando for a hora de descer.'],
      ['길을 잃었어요.', 'I am lost.', 'Eu me perdi.'],
      ['택시를 불러 주세요.', 'Please call a taxi for me.', 'Por favor, chame um táxi para mim.'],
      ['화장실이 어디예요?', 'Where is the washroom?', 'Onde fica o banheiro?'],
    ],
  },
  {
    id: 'bank', name: '은행·서류', nameEn: 'Bank, forms', icon: 'bank',
    phrases: [
      ['도움이 필요해요.', 'I need some help, please.', 'Preciso de ajuda, por favor.'],
      ['한국어 하시는 분 계세요?', 'Is there anyone who speaks Korean?', 'Tem alguém que fale coreano?'],
      ['이 서류를 설명해 주세요.', 'Could you explain this document to me?', 'Pode me explicar este documento?'],
      ['어디에 서명해요?', 'Where do I sign?', 'Onde eu assino?'],
      ['가족과 먼저 상의할게요.', 'I will talk to my family first.', 'Vou conversar com a minha família primeiro.'],
      ['복사해 주세요.', 'Could you make a copy for me?', 'Pode fazer uma cópia para mim?'],
    ],
  },
  {
    id: 'everyday', name: '인사·대화', nameEn: 'Greetings', icon: 'smile',
    phrases: [
      ['안녕하세요.', 'Hello.', 'Olá.'],
      ['감사합니다.', 'Thank you very much.', 'Agradeço muito.'],
      ['영어를 잘 못해요.', 'I do not speak much English.', 'Não falo bem português.',
        ['포르투갈어를 잘 못해요.', 'I do not speak much Portuguese.']],
      ['천천히 말해 주세요.', 'Please speak slowly.', 'Por favor, fale devagar.'],
      ['다시 말해 주세요.', 'Could you say that again, please?', 'Pode repetir, por favor?'],
      ['잠깐만 기다려 주세요.', 'One moment, please.', 'Um momento, por favor.'],
      ['전화기에 대고 말해 주세요.', 'Please speak into my phone.', 'Por favor, fale perto do meu celular.'],
    ],
  },
];

// Always English, because 911 operators in Canada answer in English.
export const EMERGENCY = [
  ['한국어 통역을 연결해 주세요.', 'Korean interpreter, please.'],
  ['구급차를 불러 주세요.', 'Please call an ambulance.'],
  ['가슴이 아파요.', 'I have chest pain.'],
  ['숨쉬기가 힘들어요.', 'I am having trouble breathing.'],
  ['넘어졌어요.', 'I fell down.'],
  ['불이 났어요.', 'There is a fire.'],
  ['도와주세요!', 'Please help me!'],
];

// Made-up conversation used until real voice translation is connected.
export const SAMPLE_CHAT = {
  ko: [
    ['이거 환불할 수 있나요?', 'Can I return this?'],
    ['네, 여기 있어요.', 'Yes, here it is.'],
    ['감사합니다. 좋은 하루 보내세요.', 'Thank you. Have a nice day.'],
  ],
  en: [
    ['Sure. Do you have the receipt?', '그럼요. 영수증 있으세요?'],
    ['Your refund will take three to five days.', '환불은 3일에서 5일 정도 걸려요.'],
    ['You too. Take care!', '네, 안녕히 가세요!'],
  ],
};

export const SAMPLE_TEXTS = [
  ['Your parcel will arrive on Tuesday.', '소포가 화요일에 도착합니다.'],
  ['The water will be shut off tomorrow from 9 a.m. to noon.', '내일 오전 9시부터 낮 12시까지 물이 나오지 않습니다.'],
  ['Please call us back to confirm your appointment.', '예약 확인을 위해 저희에게 다시 전화해 주세요.'],
];

// A fictional letter from a fictional company.
export const SAMPLE_LETTER = {
  from: 'Maple City Power',
  english: ['Electricity bill', 'Amount due: $84.20', 'Due date: January 15', 'Please pay by the due date to avoid a late fee.'],
  summary: '전기 요금 고지서예요.',
  todo: '1월 15일까지 84달러 20센트를 내세요.',
  detail: '날짜가 지나면 연체료가 붙을 수 있어요.',
};
