import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Check, Globe, Loader2 } from 'lucide-react';
import { InvitationData } from '../types/invitation';

export interface LanguageOption {
  code: string;
  name: string;
  native: string;
  dir: 'ltr' | 'rtl';
  fontFamily: string;
  googleFontUrl?: string;
}

export const SUPPORTED_LANGUAGES: Record<string, LanguageOption> = {
  en: {
    code: 'en',
    name: 'English',
    native: 'English',
    dir: 'ltr',
    fontFamily: 'inherit',
  },
  hi: {
    code: 'hi',
    name: 'Hindi',
    native: 'हिंदी',
    dir: 'ltr',
    fontFamily: "'Noto Serif Devanagari', serif",
    googleFontUrl:
      'https://fonts.googleapis.com/css2?family=Noto+Serif+Devanagari:wght@400;600;700&display=swap',
  },
  mr: {
    code: 'mr',
    name: 'Marathi',
    native: 'मराठी',
    dir: 'ltr',
    fontFamily: "'Noto Serif Devanagari', serif",
    googleFontUrl:
      'https://fonts.googleapis.com/css2?family=Noto+Serif+Devanagari:wght@400;600;700&display=swap',
  },
  gu: {
    code: 'gu',
    name: 'Gujarati',
    native: 'ગુજરાતી',
    dir: 'ltr',
    fontFamily: "'Noto Serif Gujarati', serif",
    googleFontUrl:
      'https://fonts.googleapis.com/css2?family=Noto+Serif+Gujarati:wght@400;600;700&display=swap',
  },
  bn: {
    code: 'bn',
    name: 'Bengali',
    native: 'বাংলা',
    dir: 'ltr',
    fontFamily: "'Noto Serif Bengali', serif",
    googleFontUrl:
      'https://fonts.googleapis.com/css2?family=Noto+Serif+Bengali:wght@400;600;700&display=swap',
  },
  te: {
    code: 'te',
    name: 'Telugu',
    native: 'తెలుగు',
    dir: 'ltr',
    fontFamily: "'Noto Serif Telugu', serif",
    googleFontUrl:
      'https://fonts.googleapis.com/css2?family=Noto+Serif+Telugu:wght@400;600;700&display=swap',
  },
  ta: {
    code: 'ta',
    name: 'Tamil',
    native: 'தமிழ்',
    dir: 'ltr',
    fontFamily: "'Noto Serif Tamil', serif",
    googleFontUrl:
      'https://fonts.googleapis.com/css2?family=Noto+Serif+Tamil:wght@400;600;700&display=swap',
  },
  ur: {
    code: 'ur',
    name: 'Urdu',
    native: 'اردو',
    dir: 'rtl',
    fontFamily: "'Noto Nastaliq Urdu', serif",
    googleFontUrl:
      'https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;700&display=swap',
  },
  pa: {
    code: 'pa',
    name: 'Punjabi',
    native: 'ਪੰਜਾਬੀ',
    dir: 'ltr',
    fontFamily: "'Noto Sans Gurmukhi', sans-serif",
    googleFontUrl:
      'https://fonts.googleapis.com/css2?family=Noto+Sans+Gurmukhi:wght@400;600;700&display=swap',
  },
  kn: {
    code: 'kn',
    name: 'Kannada',
    native: 'ಕನ್ನಡ',
    dir: 'ltr',
    fontFamily: "'Noto Serif Kannada', serif",
    googleFontUrl:
      'https://fonts.googleapis.com/css2?family=Noto+Serif+Kannada:wght@400;600;700&display=swap',
  },
  or: {
    code: 'or',
    name: 'Odia',
    native: 'ଓଡ଼ିଆ',
    dir: 'ltr',
    fontFamily: "'Noto Serif Odia', serif",
    googleFontUrl:
      'https://fonts.googleapis.com/css2?family=Noto+Serif+Odia:wght@400;600;700&display=swap',
  },
  ml: {
    code: 'ml',
    name: 'Malayalam',
    native: 'മലയാളം',
    dir: 'ltr',
    fontFamily: "'Noto Serif Malayalam', serif",
    googleFontUrl:
      'https://fonts.googleapis.com/css2?family=Noto+Serif+Malayalam:wght@400;600;700&display=swap',
  },
};

const UI_DICTIONARY: Record<string, Record<string, string>> = {
  en: {
    days: 'Days',
    hours: 'Hours',
    mins: 'Mins',
    secs: 'Secs',
    getDirections: 'Get Directions',
    beginJourney: 'Begin Journey',
    personalInviteFor: 'Personal Invite for',
    preWeddingTitle: 'Pre-Wedding Events',
    revealTitle: 'Special Date Reveal',
    scratchPrompt: 'Scratch the gold to see the magic date',
    theItinerary: 'The Itinerary',
    programTimeline: 'Program Timeline',
    dressCode: 'Dress Code',
    gifts: 'Registry & Gifts',
    transport: 'Travel & Transport',
    accommodation: 'Where to Stay',
    areYouComing: 'Are you coming?',
    sendRsvp: 'Send R.S.V.P',
    submitting: 'Submitting...',
    inviteTitle: 'Together with our families',
    welcomeMessage: 'Welcome to our special day',
    inviteParagraph: 'We invite you to celebrate our union as we begin our life together.',
    countdownTitle: 'Counting down to forever',
    primaryMapTitle: 'The Venue',
    closingMessage: "We can't wait to see you there!",
  },
  hi: {
    days: 'दिन',
    hours: 'घंटे',
    mins: 'मिनट',
    secs: 'सेकंड',
    getDirections: 'दिशा-निर्देश प्राप्त करें',
    beginJourney: 'शुभ यात्रा प्रारंभ',
    personalInviteFor: 'व्यक्तिगत निमंत्रण',
    preWeddingTitle: 'विवाह पूर्व उत्सव',
    revealTitle: 'शुभ तिथि अनावरण',
    scratchPrompt: 'शुभ तिथि देखने के लिए सोने को खुरचें',
    theItinerary: 'कार्यक्रम विवरण',
    programTimeline: 'कार्यक्रम समय-सारणी',
    dressCode: 'वेशभूषा (ड्रेस कोड)',
    gifts: 'उपहार एवं आशीर्वाद',
    transport: 'यातायात व्यवस्था',
    accommodation: 'आवास व्यवस्था',
    areYouComing: 'क्या आप पधार रहे हैं?',
    sendRsvp: 'R.S.V.P भेजें',
    submitting: 'भेजा जा रहा है...',
    inviteTitle: 'सपरिवार स्नेह निमंत्रण',
    welcomeMessage: 'हमारे विशेष दिन पर आपका स्वागत है',
    inviteParagraph: 'हम अपने नए जीवन की शुरुआत के इस शुभ अवसर पर आपको सादर आमंत्रित करते हैं।',
    countdownTitle: 'शुभ घड़ी (शेष समय)',
    primaryMapTitle: 'कार्यक्रम स्थल',
    closingMessage: 'हम आपका स्वागत करने के लिए उत्सुक हैं!',
  },
  mr: {
    days: 'दिवस',
    hours: 'तास',
    mins: 'मिनिटे',
    secs: 'सेकंद',
    getDirections: 'मार्गदर्शन मिळवा',
    beginJourney: 'शुभ यात्रा प्रारंभ',
    personalInviteFor: 'वैयक्तिक निमंत्रण',
    preWeddingTitle: 'विवाह पूर्व सोहळे',
    revealTitle: 'शुभ तारीख अनावरण',
    scratchPrompt: 'शुभ तारीख पाहण्यासाठी सोने घासा',
    theItinerary: 'कार्यक्रम तपशील',
    programTimeline: 'कार्यक्रम वेळापत्रक',
    dressCode: 'पोशाख (ड्रेस कोड)',
    gifts: 'भेटवस्तू आणि आशीर्वाद',
    transport: 'प्रवास व्यवस्था',
    accommodation: 'निवास व्यवस्था',
    areYouComing: 'आपण येत आहात का?',
    sendRsvp: 'R.S.V.P पाठवा',
    submitting: 'पाठवत आहे...',
    inviteTitle: 'आमच्या कुटुंबियांसह',
    welcomeMessage: 'आमच्या विशेष दिवशी आपले स्वागत आहे',
    inviteParagraph: 'आमच्या नवीन आयुष्याच्या सुरुवातीला साक्षीदार होण्यासाठी आपल्याला स्नेहपूर्वक निमंत्रण.',
    countdownTitle: 'उरलेला वेळ',
    primaryMapTitle: 'सोहळा ठिकाण',
    closingMessage: 'आपली भेट होण्याची आम्ही आतुरतेने वाट पाहत आहोत!',
  },
  gu: {
    days: 'દિવસ',
    hours: 'કલાક',
    mins: 'મિનિટ',
    secs: 'સેકન્ડ',
    getDirections: 'દિશા-નિર્દેશ મેળવો',
    beginJourney: 'શુભ યાત્રા પ્રારંભ',
    personalInviteFor: 'અંગત નિમંત્રણ',
    preWeddingTitle: 'લગ્ન પૂર્વેના ઉત્સવ',
    revealTitle: 'શુભ તારીખ અનાવરણ',
    scratchPrompt: 'શુભ તારીખ જોવા માટે સોનું ઘસો',
    theItinerary: 'કાર્યક્રમની વિગત',
    programTimeline: 'કાર્યક્રમ સમયપત્રક',
    dressCode: 'પહેરવેશ (ડ્રેસ કોડ)',
    gifts: 'ભેટ અને આશીર્વાદ',
    transport: 'વાહન વ્યવસ્થા',
    accommodation: 'રહેવાની વ્યવસ્થા',
    areYouComing: 'શું આપ પધારી રહ્યા છો?',
    sendRsvp: 'R.S.V.P મોકલો',
    submitting: 'મોકલાઈ રહ્યું છે...',
    inviteTitle: 'અમારા પરિવાર સાથે',
    welcomeMessage: 'અમારા ખાસ દિવસે આપનું સ્વાગત છે',
    inviteParagraph: 'અમારા નવા જીવનની શરૂઆતની ઉજવણીમાં આપને સહપરિવાર ભાવભર્યું આમંત્રણ.',
    countdownTitle: 'શુભ ઘડી બાકી',
    primaryMapTitle: 'સ્થળ / પધારો',
    closingMessage: 'આપને મળવાની અમે આતુરતાથી રાહ જોઈ રહ્યા છીએ!',
  },
  bn: {
    days: 'দিন',
    hours: 'ঘণ্টা',
    mins: 'মিনিট',
    secs: 'সেকেন্ড',
    getDirections: 'পথনির্দেশ দেখুন',
    beginJourney: 'শুভ যাত্রা শুরু',
    personalInviteFor: 'ব্যক্তিগত আমন্ত্রণ',
    preWeddingTitle: 'বিবাহপূর্ব অনুষ্ঠান',
    revealTitle: 'শুভ তারিখ প্রকাশ',
    scratchPrompt: 'শুভ তারিখ দেখতে সোনালী অংশটি ঘষুন',
    theItinerary: 'অনুষ্ঠানসূচি',
    programTimeline: 'অনুষ্ঠানের সময়সূচি',
    dressCode: 'পোশাকবিধি',
    gifts: 'উপহার ও আশীর্বাদ',
    transport: 'যাতায়াত ব্যবস্থা',
    accommodation: 'থাকার ব্যবস্থা',
    areYouComing: 'আপনি কি আসছেন?',
    sendRsvp: 'R.S.V.P পাঠান',
    submitting: 'পাঠানো হচ্ছে...',
    inviteTitle: 'আমাদের পরিবারের পক্ষ থেকে',
    welcomeMessage: 'আমাদের বিশেষ দিনে স্বাগতম',
    inviteParagraph: 'আমাদের নতুন জীবনের সূচনায় আপনাকে সাদর আমন্ত্রণ জানাই।',
    countdownTitle: 'শুভ মুহূর্তের অপেক্ষায়',
    primaryMapTitle: 'অনুষ্ঠানস্থল',
    closingMessage: 'আপনার উপস্থিতির অপেক্ষায় রইলাম!',
  },
  te: {
    days: 'రోజులు',
    hours: 'గంటలు',
    mins: 'నిమిషాలు',
    secs: 'సెకన్లు',
    getDirections: 'మార్గదర్శనం పొందండి',
    beginJourney: 'ప్రయాణం ప్రారంభించండి',
    personalInviteFor: 'వ్యక్తిగత ఆహ్వానం',
    preWeddingTitle: 'వివాహ పూర్వ వేడుకలు',
    revealTitle: 'శుభ తేదీ ఆవిష్కరణ',
    scratchPrompt: 'శుభ తేదీని చూడటానికి బంగారాన్ని గీకండి',
    theItinerary: 'కార్యక్రమ వివరాలు',
    programTimeline: 'కార్యక్రమ సమయసూచి',
    dressCode: 'దుస్తుల నియమావళి',
    gifts: 'కానుకలు & ఆశీస్సులు',
    transport: 'రవాణా సదుపాయం',
    accommodation: 'వసతి సదుపాయం',
    areYouComing: 'మీరు విచ్చేస్తున్నారా?',
    sendRsvp: 'R.S.V.P పంపండి',
    submitting: 'పంపుతోంది...',
    inviteTitle: 'మా కుటుంబాలతో కలిసి',
    welcomeMessage: 'మా ప్రత్యేక రోజుకు స్వాగతం',
    inviteParagraph: 'మా కొత్త జీవితాన్ని ప్రారంభించే ఈ శుభ వేడుకకు మిమ్మల్ని ఆహ్వానిస్తున్నాము.',
    countdownTitle: 'శుభ సమయం',
    primaryMapTitle: 'వేదిక',
    closingMessage: 'మిమ్మల్ని అక్కడ కలుసుకోవడానికి ఎదురు చూస్తున్నాము!',
  },
  ta: {
    days: 'நாட்கள்',
    hours: 'மணி',
    mins: 'நிமிடங்கள்',
    secs: 'வினாடிகள்',
    getDirections: 'வழிகாட்டுதல் பெறுக',
    beginJourney: 'பயணத்தை தொடங்குங்கள்',
    personalInviteFor: 'தனிப்பட்ட அழைப்பிதழ்',
    preWeddingTitle: 'திருமணத்திற்கு முந்தைய நிகழ்வுகள்',
    revealTitle: 'சிறப்பு தேதி வெளிப்பாடு',
    scratchPrompt: 'சுப தேதியைக் காண தங்கத்தை சுரண்டவும்',
    theItinerary: 'நிகழ்ச்சி நிரல்',
    programTimeline: 'நிகழ்வு கால அட்டவணை',
    dressCode: 'ஆடை விதிமுறை',
    gifts: 'பரிசுகள் & வாழ்த்துகள்',
    transport: 'போக்குவரத்து வசதி',
    accommodation: 'தங்குமிட வசதி',
    areYouComing: 'நீங்கள் வருகிறீர்களா?',
    sendRsvp: 'R.S.V.P அனுப்பவும்',
    submitting: 'அனுப்புகிறது...',
    inviteTitle: 'எங்கள் குடும்பங்களுடன் இணைந்து',
    welcomeMessage: 'எங்கள் சிறப்பு நாளுக்கு வரவேற்கிறோம்',
    inviteParagraph: 'எங்கள் புதிய வாழ்க்கையின் தொடக்கத்தைக் கொண்டாட உங்களை அன்புடன் அழைக்கிறோம்.',
    countdownTitle: 'சுப முகூர்த்தத்திற்கான கவுண்டவுன்',
    primaryMapTitle: 'நிகழ்விடம்',
    closingMessage: 'உங்களை அங்கு காண ஆவலுடன் காத்திருக்கிறோம்!',
  },
  ur: {
    days: 'دن',
    hours: 'گھنٹے',
    mins: 'منٹ',
    secs: 'سیکنڈ',
    getDirections: 'راستہ دیکھیں',
    beginJourney: 'سفر کا آغاز',
    personalInviteFor: 'ذاتی دعوت نامہ',
    preWeddingTitle: 'شادی سے قبل تقریبات',
    revealTitle: 'خاص تاریخ کا انکشاف',
    scratchPrompt: 'خاص تاریخ دیکھنے کے لیے سونے کو کھرچیں',
    theItinerary: 'پروگرام کی تفصیل',
    programTimeline: 'تقریب کا شیڈول',
    dressCode: 'لباس کا انتخاب',
    gifts: 'تحائف اور دعائیں',
    transport: 'آمدورفت کی سہولت',
    accommodation: 'قیام کا انتظام',
    areYouComing: 'کیا آپ تشریف لا رہے ہیں؟',
    sendRsvp: 'R.S.V.P بھیجیں',
    submitting: 'بھیجا جا رہا ہے...',
    inviteTitle: 'ہمارے خاندانوں کی جانب سے',
    welcomeMessage: 'ہمارے خاص دن پر خوش آمدید',
    inviteParagraph: 'ہم اپنی نئی زندگی کے آغاز کی خوشی میں آپ کو شرکت کی دعوت دیتے ہیں۔',
    countdownTitle: 'خوشیوں کا انتظار',
    primaryMapTitle: 'مقام تقریب',
    closingMessage: 'ہمیں آپ کی آمد کا بے صبری سے انتظار رہے گا!',
  },
  pa: {
    days: 'ਦਿਨ',
    hours: 'ਘੰਟੇ',
    mins: 'ਮਿੰਟ',
    secs: 'ਸਕਿੰਟ',
    getDirections: 'ਰਸਤਾ ਵੇਖੋ',
    beginJourney: 'ਯਾਤਰਾ ਸ਼ੁਰੂ ਕਰੋ',
    personalInviteFor: 'ਨਿੱਜੀ ਸੱਦਾ',
    preWeddingTitle: 'ਵਿਆਹ ਤੋਂ ਪਹਿਲਾਂ ਦੇ ਸਮਾਗਮ',
    revealTitle: 'ਖ਼ਾਸ ਮਿਤੀ ਦਾ ਖੁਲਾਸਾ',
    scratchPrompt: 'ਸ਼ੁਭ ਮਿਤੀ ਵੇਖਣ ਲਈ ਸੋਨੇ ਨੂੰ ਖੁਰਚੋ',
    theItinerary: 'ਸਮਾਗਮ ਵੇਰਵਾ',
    programTimeline: 'ਸਮਾਗਮ ਸਮਾਂ-ਸਾਰਣੀ',
    dressCode: 'ਪਹਿਰਾਵਾ (ਡਰੈਸ ਕੋਡ)',
    gifts: 'ਤੋਹਫ਼ੇ ਅਤੇ ਅਸੀਸਾਂ',
    transport: 'ਸਵਾਰੀ ਦਾ ਪ੍ਰਬੰਧ',
    accommodation: 'ਰਹਿਣ ਦਾ ਪ੍ਰਬੰਧ',
    areYouComing: 'ਕੀ ਤੁਸੀਂ ਆ ਰਹੇ ਹੋ?',
    sendRsvp: 'R.S.V.P ਭੇਜੋ',
    submitting: 'ਭੇਜਿਆ ਜਾ ਰਿਹਾ ਹੈ...',
    inviteTitle: 'ਸਾਡੇ ਪਰਿਵਾਰਾਂ ਸਮੇਤ',
    welcomeMessage: 'ਸਾਡੇ ਖ਼ਾਸ ਦਿਨ ਤੇ ਤੁਹਾਡਾ ਸਵਾਗਤ ਹੈ',
    inviteParagraph: 'ਅਸੀਂ ਆਪਣੇ ਨਵੇਂ ਜੀਵਨ ਦੀ ਸ਼ੁਰੂਆਤ ਦਾ ਜਸ਼ਨ ਮਨਾਉਣ ਲਈ ਤੁਹਾਨੂੰ ਸੱਦਾ ਦਿੰਦੇ ਹਾਂ।',
    countdownTitle: 'ਬਾਕੀ ਸਮਾਂ',
    primaryMapTitle: 'ਸਮਾਗਮ ਦਾ ਸਥਾਨ',
    closingMessage: 'ਅਸੀਂ ਤੁਹਾਨੂੰ ਉੱਥੇ ਮਿਲਣ ਦੀ ਉਡੀਕ ਕਰ ਰਹੇ ਹਾਂ!',
  },
  kn: {
    days: 'ದಿನಗಳು',
    hours: 'ಗಂಟೆಗಳು',
    mins: 'ನಿಮಿಷಗಳು',
    secs: 'ಸೆಕೆಂಡುಗಳು',
    getDirections: 'ದಾರಿಯನ್ನು ಪಡೆಯಿರಿ',
    beginJourney: 'ಪ್ರಯಾಣ ಪ್ರಾರಂಭಿಸಿ',
    personalInviteFor: 'ವೈಯಕ್ತಿಕ ಆಹ್ವಾನ',
    preWeddingTitle: 'ವಿವಾಹ ಪೂರ್ವ ಸಮಾರಂಭಗಳು',
    revealTitle: 'ವಿಶೇಷ ದಿನಾಂಕ ಅನಾವರಣ',
    scratchPrompt: 'ಶುಭ ದಿನಾಂಕ ನೋಡಲು ಚಿನ್ನವನ್ನು ಉಜ್ಜಿರಿ',
    theItinerary: 'ಕಾರ್ಯಕ್ರಮದ ವಿವರ',
    programTimeline: 'ಕಾರ್ಯಕ್ರಮದ ವೇಳಾಪಟ್ಟಿ',
    dressCode: 'ಉಡುಪಿನ ಶೈಲಿ',
    gifts: 'ಉಡುಗೊರೆಗಳು & ಆಶೀರ್ವಾದ',
    transport: 'ಸಾರಿಗೆ ವ್ಯವಸ್ಥೆ',
    accommodation: 'ವಸತಿ ವ್ಯವಸ್ಥೆ',
    areYouComing: 'ನೀವು ಆಗಮಿಸುತ್ತಿದ್ದೀರಾ?',
    sendRsvp: 'R.S.V.P ಕಳುಹಿಸಿ',
    submitting: 'ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ...',
    inviteTitle: 'ನಮ್ಮ ಕುಟುಂಬಗಳೊಂದಿಗೆ',
    welcomeMessage: 'ನಮ್ಮ ವಿಶೇಷ ದಿನಕ್ಕೆ ಸ್ವಾಗತ',
    inviteParagraph: 'ನಮ್ಮ ಹೊಸ ಜೀವನದ ಆರಂಭವನ್ನು ಆಚರಿಸಲು ನಿಮ್ಮನ್ನು ಪ್ರೀತಿಯಿಂದ ಆಹ್ವಾನಿಸುತ್ತೇವೆ.',
    countdownTitle: 'ಉಳಿದ ಸಮಯ',
    primaryMapTitle: 'ಕಾರ್ಯಕ್ರಮದ ಸ್ಥಳ',
    closingMessage: 'ನಿಮ್ಮನ್ನು ಅಲ್ಲಿ ಭೇಟಿಯಾಗಲು ನಾವು ಕಾತುರದಿಂದ ಕಾಯುತ್ತಿದ್ದೇವೆ!',
  },
  or: {
    days: 'ଦିନ',
    hours: 'ଘଣ୍ଟା',
    mins: 'ମିନିଟ୍',
    secs: 'ସେକେଣ୍ଡ',
    getDirections: 'ଦିଗନିର୍ଦ୍ଦେଶ ଦେଖନ୍ତୁ',
    beginJourney: 'ଶୁଭ ଯାତ୍ରା ଆରମ୍ଭ',
    personalInviteFor: 'ବ୍ୟକ୍ତିଗତ ନିମନ୍ତ୍ରଣ',
    preWeddingTitle: 'ବିବାହ ପୂର୍ବ ଉତ୍ସବ',
    revealTitle: 'ଶୁଭ ତାରିଖ ଉନ୍ମୋଚନ',
    scratchPrompt: 'ଶୁଭ ତାରିଖ ଦେଖିବାକୁ ସୁନାକୁ ଘଷନ୍ତୁ',
    theItinerary: 'କାର୍ଯ୍ୟକ୍ରମ ବିବରଣୀ',
    programTimeline: 'କାର୍ଯ୍ୟକ୍ରମ ସମୟସୂଚୀ',
    dressCode: 'ପୋଷାକ ଶୈଳୀ',
    gifts: 'ଉପହାର ଓ ଆଶୀର୍ବାଦ',
    transport: 'ଯାତାୟାତ ବ୍ୟବସ୍ଥା',
    accommodation: 'ରହିବା ବ୍ୟବସ୍ଥା',
    areYouComing: 'ଆପଣ ଆସୁଛନ୍ତି କି?',
    sendRsvp: 'R.S.V.P ପଠାନ୍ତୁ',
    submitting: 'ପଠାଯାଉଛି...',
    inviteTitle: 'ଆମ ପରିବାର ସହିତ',
    welcomeMessage: 'ଆମ ବିଶେଷ ଦିନକୁ ସ୍ୱାଗତ',
    inviteParagraph: 'ଆମ ନୂତନ ଜୀବନର ଶୁଭାରମ୍ଭରେ ଯୋଗଦେବାକୁ ଆପଣଙ୍କୁ ସାଦର ନିମନ୍ତ୍ରଣ।',
    countdownTitle: 'ବାକି ସମୟ',
    primaryMapTitle: 'ଅନୁଷ୍ଠାନ ସ୍ଥଳ',
    closingMessage: 'ଆପଣଙ୍କୁ ସେଠାରେ ଭେଟିବାକୁ ଆମେ ଅପେକ୍ଷା କରିଛୁ!',
  },
  ml: {
    days: 'ദിവസങ്ങൾ',
    hours: 'മണിക്കൂർ',
    mins: 'മിനിറ്റ്',
    secs: 'സെക്കൻഡ്',
    getDirections: 'വഴികൾ മനസ്സിലാക്കുക',
    beginJourney: 'യാത്ര ആരംഭിക്കുക',
    personalInviteFor: 'വ്യക്തിഗത ക്ഷണം',
    preWeddingTitle: 'വിവാഹപൂർവ്വ ആഘോഷങ്ങൾ',
    revealTitle: 'പ്രത്യേക തീയതി വെളിപ്പെടുത്തൽ',
    scratchPrompt: 'ശുഭദിനം കാണാൻ സ്വർണ്ണനിറം ചുരണ്ടുക',
    theItinerary: 'ചടങ്ങുകളുടെ വിവരങ്ങൾ',
    programTimeline: 'ചടങ്ങുകളുടെ സമയക്രമം',
    dressCode: 'വസ്ത്രധാരണ രീതി',
    gifts: 'സമ്മാനങ്ങളും ആശംസകളും',
    transport: 'യാത്ര സൗകര്യം',
    accommodation: 'താമസ സൗകര്യം',
    areYouComing: 'നിങ്ങൾ പങ്കെടുക്കുന്നുണ്ടോ?',
    sendRsvp: 'R.S.V.P അയയ്ക്കുക',
    submitting: 'അയയ്ക്കുന്നു...',
    inviteTitle: 'ഞങ്ങളുടെ കുടുംബങ്ങളോടൊപ്പം',
    welcomeMessage: 'ഞങ്ങളുടെ പ്രത്യേക ദിനത്തിലേക്ക് സ്വാഗതം',
    inviteParagraph: 'ഞങ്ങളുടെ പുതിയ ജീവിതത്തിന്റെ തുടക്കം ആഘോഷിക്കാൻ നിങ്ങളെ സ്നേഹപൂർവ്വം ക്ഷണിക്കുന്നു.',
    countdownTitle: 'ബാക്കി സമയം',
    primaryMapTitle: 'വേദി',
    closingMessage: 'നിങ്ങളെ അവിടെ കാണാൻ ഞങ്ങൾ ആകാംക്ഷയോടെ കാത്തിരിക്കുന്നു!',
  },
};

interface TranslationContextValue {
  currentLang: string;
  setLanguage: (langCode: string) => void;
  isTranslating: boolean;
  tUI: (key: string, fallback?: string) => string;
  translatedData: InvitationData;
}

const TranslationContext = createContext<TranslationContextValue | null>(null);

export function TranslationProvider({
  rawContent,
  children,
}: {
  rawContent: InvitationData;
  children: React.ReactNode;
}) {
  const [currentLang, setCurrentLang] = useState('en');
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedData, setTranslatedData] = useState<InvitationData>(rawContent);

  useEffect(() => {
    const lang = SUPPORTED_LANGUAGES[currentLang];
    if (lang?.googleFontUrl && !document.querySelector(`link[href="${lang.googleFontUrl}"]`)) {
      const link = document.createElement('link');
      link.href = lang.googleFontUrl;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
  }, [currentLang]);

  const setLanguage = (langCode: string) => {
    setCurrentLang(langCode);
    if (langCode === 'en') {
      setTranslatedData(rawContent);
      return;
    }

    setIsTranslating(true);
    window.setTimeout(() => {
      const dict = UI_DICTIONARY[langCode] || UI_DICTIONARY.en;
      setTranslatedData({
        ...rawContent,
        inviteTitle: { ...rawContent.inviteTitle, value: dict.inviteTitle || rawContent.inviteTitle.value },
        welcomeMessage: { ...rawContent.welcomeMessage, value: dict.welcomeMessage || rawContent.welcomeMessage.value },
        inviteParagraph: { ...rawContent.inviteParagraph, value: dict.inviteParagraph || rawContent.inviteParagraph.value },
        countdownTitle: { ...rawContent.countdownTitle, value: dict.countdownTitle || rawContent.countdownTitle.value },
        preWeddingTitle: dict.preWeddingTitle || rawContent.preWeddingTitle,
        revealTitle: dict.revealTitle || rawContent.revealTitle,
        primaryMapTitle: dict.primaryMapTitle || rawContent.primaryMapTitle,
        closingMessage: { ...rawContent.closingMessage, value: dict.closingMessage || rawContent.closingMessage.value },
      });
      setIsTranslating(false);
    }, 220);
  };

  const tUI = (key: string, fallback = '') => {
    return UI_DICTIONARY[currentLang]?.[key] || UI_DICTIONARY.en[key] || fallback;
  };

  const langInfo = SUPPORTED_LANGUAGES[currentLang] || SUPPORTED_LANGUAGES.en;

  return (
    <TranslationContext.Provider
      value={{ currentLang, setLanguage, isTranslating, tUI, translatedData }}
    >
      <div
        dir={langInfo.dir}
        style={{ fontFamily: langInfo.fontFamily }}
        className={`transition-all duration-300 ${currentLang !== 'en' ? 'non-english-lang' : ''} ${
          isTranslating ? 'opacity-75 blur-[0.3px]' : 'opacity-100'
        }`}
      >
        {children}
      </div>
    </TranslationContext.Provider>
  );
}

export function useTranslation() {
  const ctx = useContext(TranslationContext);
  if (!ctx) {
    throw new Error('useTranslation must be used within TranslationProvider');
  }
  return ctx;
}

export function LanguageSwitcher() {
  const { currentLang, setLanguage, isTranslating } = useTranslation();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeLang = SUPPORTED_LANGUAGES[currentLang] || SUPPORTED_LANGUAGES.en;

  return (
    <div className="fixed top-4 left-4 z-[9999]" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 bg-black/70 hover:bg-black/90 text-white backdrop-blur-xl px-3.5 py-2 rounded-full border border-white/20 shadow-2xl transition-all transform active:scale-95 group cursor-pointer"
        aria-label="Select Language"
      >
        {isTranslating ? (
          <Loader2 className="w-4 h-4 text-amber-400 animate-spin" />
        ) : (
          <Globe className="w-4 h-4 text-amber-400 group-hover:rotate-12 transition-transform duration-300" />
        )}
        <span className="text-xs font-semibold tracking-wide uppercase whitespace-nowrap">
          {activeLang.native}
        </span>
      </button>

      {open && (
        <div className="absolute left-0 mt-2 w-56 max-h-80 overflow-y-auto bg-slate-950/95 backdrop-blur-2xl border border-white/15 rounded-2xl p-2 shadow-2xl space-y-1">
          <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-white/10 mb-1">
            Choose Language
          </div>
          {Object.values(SUPPORTED_LANGUAGES).map((lang) => {
            const isSelected = currentLang === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  setLanguage(lang.code);
                  setOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs flex justify-between items-center transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{lang.native}</span>
                  <span className="text-[10px] text-slate-400">{lang.name}</span>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
