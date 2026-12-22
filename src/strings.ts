export const STRINGS = {
  my: {
    title: "ပါဠိ အဘိဓာန်",
    hint: "ဝက်ဘ်စာမျက်နှာပေါ်မှ ပါဠိစကားလုံးကို ရွေးပြီး ညာကလစ်နှိပ်၍ “Look up Pāḷi” ကို ရွေးပါ။",
    loading: "ရှာနေပါသည်…",
    none: "ဤစကားလုံးကို မတွေ့ပါ။",
    similar: "ဆင်တူစကားလုံးများ",
    error: "အဘိဓာန်ကို ဖွင့်မရပါ။ အင်တာနက်ကို စစ်ဆေးပြီး ထပ်ကြိုးစားပါ။",
    retry: "ထပ်ကြိုးစားရန်",
    credits: "အရင်းအမြစ်များ",
    other: "English",
  },
  en: {
    title: "Pāḷi Dictionary",
    hint: "Select a Pāḷi word on a web page, right-click and choose “Look up Pāḷi”.",
    loading: "Looking up…",
    none: "This word was not found.",
    similar: "Similar words",
    error: "The dictionary could not be loaded. Check the connection and try again.",
    retry: "Try again",
    credits: "Sources",
    other: "မြန်မာ",
  },
};

export type Language = keyof typeof STRINGS;
