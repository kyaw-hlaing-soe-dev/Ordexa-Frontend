import type { Language } from '@/shared/types/common.types'

export interface LandingCopy {
  plansLabel: string
  plansHeading: string
  plans: readonly {
    name: 'Free' | 'Pro' | 'Business'
    audience: string
    features: readonly string[]
    exclusion?: string
  }[]
  telegramPhotoAlt: string
  paymentsPhotoAlt: string
  story: readonly [string, string, string]
  pageTitle: string
  features: string
  questions: string
  demo: string
  headline: string
  accent: string
  intro: string
  start: string
  more: string
  sample: string
  ledger: string
  item: string
  variant: string
  available: string
  units: string
  cartNote: string
  history: string
  events: readonly [string, string, string, string]
  actions: readonly [string, string, string, string]
  heading: string
  cards: readonly [string, string, string][]
  faq: string
  answers: readonly [string, string][]
  previewCta: string
  navLabel: string
  switchLabel: string
  switchLangAttr: Language
}

export const landingCopy: Record<Language, LandingCopy> = {
  en: {
    plansLabel: 'Plans',
    plansHeading: 'Choose a plan for your shop',
    plans: [
      {
        name: 'Free',
        audience: 'For a small team getting its first stockroom and counter online.',
        features: [
          'Basic inventory management',
          'Basic order management',
          'Mini POS',
          'Basic dashboard',
          'Limited employee accounts',
        ],
        exclusion: 'No AI Sales Bot',
      },
      {
        name: 'Pro',
        audience: 'For a busy shop managing the counter, Telegram orders, and daily expenses.',
        features: [
          'Complete inventory management',
          'Complete order management',
          'Mini POS',
          'Expense management',
          'Advanced dashboard and reports',
          'More employee accounts',
          'AI Sales Bot',
        ],
      },
      {
        name: 'Business',
        audience: 'For owners who need to see how each branch is doing and control staff access.',
        features: [
          'Everything in Pro',
          'Multiple branches',
          'Advanced employee permissions',
          'Advanced analytics',
          'More employee accounts',
        ],
      },
    ],
    telegramPhotoAlt:
      'ShopAssist Bot on Telegram showing earbud availability, price, and ordering options',
    paymentsPhotoAlt:
      'Mobile wallets in Myanmar, including KBZPay and WavePay. Open the full payments graphic.',
    story: [
      'One shirt sells at the counter.',
      'Two more sell on Telegram.',
      'Five left on the shelf.',
    ],
    pageTitle: 'Ordexa · Shop and Telegram sales',
    features: 'Features',
    questions: 'Questions',
    demo: 'Stock demo',
    headline: 'Sell in store and on Telegram.',
    accent: 'Keep one stock count.',
    intro:
      'Follow one shirt from your counter to a Telegram cart. See exactly how each sale changes the stock on your shelf.',
    start: 'Try the stock demo',
    more: 'Explore features',
    sample: 'Demo shop',
    ledger: 'Inventory ledger',
    item: 'Classic cotton tee',
    variant: 'Black / Medium',
    available: 'Available',
    units: 'units',
    cartNote: 'Stock changes only when the order is confirmed.',
    history: 'Stock activity',
    events: [
      'Opening balance',
      'Counter sale',
      'Added to Telegram cart',
      'Telegram order confirmed',
    ],
    actions: [
      'Sell one at the counter',
      'Add two to Telegram cart',
      'Confirm Telegram order',
      'Replay demo',
    ],
    heading: 'One shop, from counter to checkout.',
    cards: [
      [
        'Inventory',
        'Track each size and colour',
        'Give every variant its own SKU. See what is available before taking another order.',
      ],
      [
        'Telegram orders',
        'Follow the sale across channels',
        'Review POS, manual, and Telegram orders together, with a distinct status for each payment.',
      ],
      [
        'Payments',
        'Review local payments',
        'Check KBZPay and WavePay slips before marking a payment as paid. Record cash on delivery separately.',
      ],
    ],
    faq: 'Seller questions',
    answers: [
      [
        'When does the stock count change?',
        'In this demo a completed counter sale or confirmed Telegram order reduces stock. Adding an item to a cart keeps the available quantity the same.',
      ],
      [
        'How does payment verification work?',
        'For KBZPay and WavePay, the customer sends a transfer slip. Staff check the payment and update its status independently of delivery.',
      ],
      [
        'Can customers choose pickup or delivery?',
        'The planned Telegram checkout supports pickup and delivery, with township, address, and delivery fee for delivery orders.',
      ],
    ],
    previewCta: 'Preview dashboard',
    navLabel: 'Navigation',
    switchLabel: 'မြန်မာ',
    switchLangAttr: 'my',
  },
  my: {
    plansLabel: 'အစီအစဉ်များ',
    plansHeading: 'သင့်ဆိုင်နှင့် ကိုက်ညီသော အစီအစဉ်ကို ရွေးချယ်ပါ',
    plans: [
      {
        name: 'Free',
        audience: 'ကုန်လက်ကျန်နှင့် ကောင်တာအရောင်းကို စတင်စီမံလိုသော ဆိုင်ငယ်များအတွက်။',
        features: [
          'အခြေခံ ကုန်လက်ကျန်စီမံမှု',
          'အခြေခံ အော်ဒါစီမံမှု',
          'အသေးစား အရောင်းကောင်တာ (POS)',
          'အခြေခံ ဒက်ရှ်ဘုတ်',
          'ဝန်ထမ်းအကောင့် အရေအတွက် ကန့်သတ်ထားသည်',
        ],
        exclusion: 'AI Sales Bot မပါဝင်ပါ',
      },
      {
        name: 'Pro',
        audience: 'ကောင်တာအရောင်း၊ Telegram အော်ဒါနှင့် နေ့စဉ်အသုံးစရိတ်များကို တစ်နေရာတည်းတွင် စီမံလိုသော ဆိုင်များအတွက်။',
        features: [
          'ကုန်လက်ကျန် အပြည့်အစုံ စီမံမှု',
          'အော်ဒါ အပြည့်အစုံ စီမံမှု',
          'အသေးစား အရောင်းကောင်တာ (POS)',
          'အသုံးစရိတ် စီမံမှု',
          'အဆင့်မြင့် ဒက်ရှ်ဘုတ်နှင့် အစီရင်ခံစာများ',
          'ဝန်ထမ်းအကောင့် ပိုမိုအသုံးပြုနိုင်မှု',
          'AI Sales Bot',
        ],
      },
      {
        name: 'Business',
        audience: 'ဆိုင်ခွဲအလိုက် ရောင်းအားကို ကြည့်ရှုပြီး ဝန်ထမ်းလုပ်ပိုင်ခွင့်များ သတ်မှတ်လိုသော ဆိုင်ရှင်များအတွက်။',
        features: [
          'Pro တွင် ပါဝင်သမျှ',
          'ဆိုင်ခွဲများစွာ စီမံမှု',
          'ဝန်ထမ်းလုပ်ပိုင်ခွင့်များ အသေးစိတ် သတ်မှတ်နိုင်မှု',
          'အဆင့်မြင့် အချက်အလက် ဆန်းစစ်မှု',
          'ဝန်ထမ်းအကောင့် ပိုမိုအသုံးပြုနိုင်မှု',
        ],
      },
    ],
    telegramPhotoAlt:
      'Telegram ရှိ ShopAssist Bot က နားကြပ်လက်ကျန်၊ ဈေးနှုန်းနှင့် မှာယူနိုင်သည့်နည်းလမ်းများကို ပြသထားပုံ',
    paymentsPhotoAlt: 'KBZPay နှင့် WavePay အပါအဝင် မိုဘိုင်းပိုက်ဆံအိတ်များ။ ငွေပေးချေမှုနည်းလမ်းများ ပုံအပြည့်ကို ဖွင့်ကြည့်ပါ။',
    story: [
      'ဆိုင်မပိတ်တဲ့ အရောင်းစနစ်၊ အချိန်မကုန်တဲ့ စျေးကွက်ရှာဖွေရေး',
      'စာရင်းသွင်းရုံနဲ့ ဈေးကွက်ထဲ ချက်ချင်း ရောက်သွားမယ်',
      'ဝယ်သူရှိတဲ့နေရာတိုင်းမှာ သင့်ဆိုင် အမြဲရှိနေပါစေ',
    ],
    pageTitle: 'Ordexa · ဆိုင်နှင့် Telegram အရောင်းစီမံခန့်ခွဲမှု',
    features: 'လုပ်ဆောင်ချက်များ',
    questions: 'မေးခွန်းများ',
    demo: 'လက်ကျန်နမူနာ',
    headline: 'ကုန်လက်ကျန်ကနေ လူမှုကွန်ရက်အရောင်းအထိ',
    accent: 'စက္ကန့်ပိုင်းအတွင်း ချိတ်ဆက်လိုက်ပါ',
    intro: 'ဆိုင်ကောင်တာနဲ့ Telegram မှာ အင်္ကျီရောင်းတဲ့အခါ လက်ကျန်ဘယ်လိုပြောင်းသွားလဲဆိုတာ ကိုယ်တိုင်စမ်းကြည့်ပါ။',
    start: 'နမူနာ စမ်းကြည့်ရန်',
    more: 'လုပ်ဆောင်ချက်များ',
    sample: 'နမူနာဆိုင်',
    ledger: 'ကုန်လက်ကျန်စာရင်း',
    item: 'ချည်သား တီရှပ်',
    variant: 'အနက် / အလတ်',
    available: 'ရနိုင်သော လက်ကျန်',
    units: 'ထည်',
    cartNote: 'အော်ဒါ အတည်ပြုမှသာ လက်ကျန် လျော့ပါမည်။',
    history: 'ကုန်လှုပ်ရှားမှု',
    events: ['အစလက်ကျန်', 'ကောင်တာမှ ရောင်းချမှု', 'Telegram ခြင်းထဲ ထည့်ထားသည်', 'Telegram အော်ဒါ အတည်ပြုပြီး'],
    actions: [
      'ကောင်တာမှာ တစ်ထည်ရောင်းရန်',
      'Telegram ခြင်းထဲ နှစ်ထည်ထည့်ရန်',
      'Telegram အော်ဒါ အတည်ပြုရန်',
      'ပြန်စမ်းကြည့်ရန်',
    ],
    heading: 'ကုန်လက်ကျန်မှ အရောင်းအထိ',
    cards: [
      [
        'ကုန်စာရင်း',
        'အရွယ်အစား၊ အရောင်အလိုက် စစ်ဆေးပါ',
        'အမျိုးအစားတစ်ခုစီကို SKU သတ်မှတ်ပြီး အော်ဒါမယူမီ ရနိုင်တဲ့ အရေအတွက်ကို ကြည့်ပါ။',
      ],
      [
        'Telegram အော်ဒါများ',
        'အရောင်းလမ်းကြောင်းစုံကို ကြည့်ပါ',
        'POS၊ Telegram နဲ့ ကိုယ်တိုင်ထည့်ထားတဲ့ အော်ဒါတွေကို စုစည်းကြည့်ပြီး ငွေပေးချေမှု အခြေအနေကို သီးခြားစစ်ပါ။',
      ],
      [
        'ငွေပေးချေမှု',
        'ငွေလွှဲမှတ်တမ်း စစ်ဆေးပါ',
        'KBZPay နဲ့ WavePay ငွေလွှဲပြေစာကို စစ်ဆေးပြီးမှ ငွေရပြီးအဖြစ် မှတ်ပါ။ အိမ်အရောက် ငွေချေမှုကိုလည်း သီးခြားမှတ်ပါ။',
      ],
    ],
    faq: 'ဆိုင်ရှင်များ မေးလေ့ရှိသည်များ',
    answers: [
      [
        'လက်ကျန်က ဘယ်အချိန်မှာ ပြောင်းလဲသလဲ။',
        'နမူနာမှာ ကောင်တာက ရောင်းလိုက်တဲ့အခါ ဒါမှမဟုတ် Telegram အော်ဒါကို အတည်ပြုတဲ့အခါ လက်ကျန် လျော့သွားပါတယ်။ ခြင်းထဲထည့်ရုံနဲ့ လက်ကျန် မပြောင်းပါ။',
      ],
      [
        'ငွေလွှဲမှုကို ဘယ်လို စစ်ဆေးသလဲ။',
        'ဝယ်သူက KBZPay သို့မဟုတ် WavePay ပြေစာကို ပို့ပေးပါတယ်။ ဝန်ထမ်းက စစ်ဆေးပြီး ငွေပေးချေမှု အခြေအနေကို ပို့ဆောင်မှုနဲ့ သီးခြား မှတ်တမ်းတင်ပါ။',
      ],
      [
        'ဆိုင်မှာ လာယူလို့ ရမလား။',
        'စီစဉ်ထားတဲ့ Telegram အော်ဒါစနစ်မှာ ဆိုင်လာယူခြင်းနဲ့ အိမ်အရောက်ပို့ခြင်းကို ရွေးနိုင်ပါမယ်။ ပို့ဆောင်ဖို့ မြို့နယ်၊ လိပ်စာနဲ့ ပို့ခကို မှတ်တမ်းတင်ပါမယ်။',
      ],
    ],
    previewCta: 'နမူနာ ဒက်ရှ်ဘုတ်ကို ကြည့်ရန်',
    navLabel: 'လမ်းညွှန်',
    switchLabel: 'English',
    switchLangAttr: 'en',
  },
}
