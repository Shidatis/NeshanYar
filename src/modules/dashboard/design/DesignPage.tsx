import { DesignColorPicker, StrokeColorPicker } from "@/modules/dashboard/design/StrokeColorPicker";

/** Font size dropdown labels (pt). Keep in sync with FONT_SIZE_OPTIONS in public/js/designnext/main.js. */
const FONT_SIZE_OPTIONS_PT = [
  6, 7, 8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 40, 48, 60, 72, 96, 120, 144, 160, 180, 200,
];

/**
 * Built-in fonts for the Corel-style picker. `family` = internal family name from the font file
 * (name table ID 1/16); `legacy` = old short key still accepted in saved designs.
 * Must match FONT_URLS in public/js/designnext/geometry/designs-vector-fonts.js and @font-face in app/styles/designs-fonts.css.
 */
const DESIGN_FONTS: { family: string; fa: string; format: "TT" | "OT"; legacy?: string }[] = [
  { family: "Vazir", fa: "وزیر", format: "TT" },
  { family: "Vazirmatn", fa: "وزیرمتن", format: "TT" },
  { family: "Samim", fa: "صمیم", format: "TT" },
  { family: "Sahel", fa: "ساحل", format: "TT" },
  { family: "Tanha", fa: "تنها", format: "TT" },
  { family: "B Titr", fa: "تیتر", format: "TT", legacy: "Titr" },
  { family: "B Yekan", fa: "یکان", format: "TT", legacy: "Yekan" },
  { family: "Rokh", fa: "رخ", format: "TT" },
  { family: "IranNastaliq 3.04", fa: "نستعلیق", format: "TT", legacy: "Nastaliq" },
  { family: "Kalameh", fa: "کلمه", format: "TT" },
  { family: "Pinar", fa: "پینار", format: "TT" },
  { family: "Morabba", fa: "مربع", format: "TT" },
  { family: "Dima Esfahan", fa: "اصفهان", format: "TT", legacy: "Esfahan" },
  { family: "Dima Classic", fa: "کلاسیک", format: "TT", legacy: "Classic" },
  { family: "B Farnaz", fa: "فرناز", format: "TT", legacy: "Farnaz" },
  { family: "Zemestan", fa: "زمستان", format: "TT" },
  { family: "IR Luxury", fa: "لاکچری", format: "TT", legacy: "Luxury" },
  { family: "B Arabic Style", fa: "عربیک استایل", format: "TT" },
  { family: "B Arash", fa: "آرش", format: "TT" },
  { family: "B Aria", fa: "آریا", format: "TT" },
  { family: "B Arshia", fa: "عرشیا", format: "TT" },
  { family: "B Aseman", fa: "آسمان", format: "TT" },
  { family: "B Badkonak", fa: "بادکنک", format: "TT" },
  { family: "B Badr", fa: "بدر", format: "TT" },
  { family: "B Bardiya", fa: "بردیا", format: "TT" },
  { family: "B Cheshmeh", fa: "چشمه", format: "TT" },
  { family: "B Compset", fa: "کامپست", format: "TT" },
  { family: "B Davat", fa: "دعوت", format: "TT" },
  { family: "B Elham", fa: "الهام", format: "TT" },
  { family: "B Fantezy", fa: "فانتزی", format: "TT" },
  { family: "B Ferdosi", fa: "فردوسی", format: "TT" },
  { family: "B Haleh", fa: "هاله", format: "TT" },
  { family: "B Homa", fa: "هما", format: "TT" },
  { family: "B Jadid", fa: "جدید", format: "TT" },
  { family: "B Jalal", fa: "جلال", format: "TT" },
  { family: "B Johar", fa: "جوهر", format: "TT" },
  { family: "B Kamran", fa: "کامران", format: "TT" },
  { family: "B Kaveh", fa: "کاوه", format: "TT" },
  { family: "B Koodak", fa: "کودک", format: "TT" },
  { family: "B Kourosh", fa: "کوروش", format: "TT" },
  { family: "B Lotus", fa: "لوتوس", format: "TT" },
  { family: "B Mahsa", fa: "مهسا", format: "TT" },
  { family: "B Majid Shadow", fa: "مجید سایه‌دار", format: "TT" },
  { family: "B Masjed", fa: "مسجد", format: "TT" },
  { family: "B Medad", fa: "مداد", format: "TT" },
  { family: "B Mitra", fa: "میترا", format: "TT" },
  { family: "B Moj", fa: "موج", format: "TT" },
  { family: "B Morvarid", fa: "مروارید", format: "TT" },
  { family: "B Narenj", fa: "نارنج", format: "TT" },
  { family: "B Narm", fa: "نرم", format: "TT" },
  { family: "B Nasim", fa: "نسیم", format: "TT" },
  { family: "B Nazanin", fa: "نازنین", format: "TT" },
  { family: "B Paatch", fa: "پاتچ", format: "TT" },
  { family: "B Persian Gulf", fa: "خلیج فارس", format: "TT" },
  { family: "B Roya", fa: "رویا", format: "TT" },
  { family: "B Sahra", fa: "صحرا", format: "TT" },
  { family: "B Salam", fa: "سلام", format: "TT" },
  { family: "B Siavash", fa: "سیاوش", format: "TT" },
  { family: "B Sina", fa: "سینا", format: "TT" },
  { family: "B Sooreh", fa: "سوره", format: "TT" },
  { family: "B Sorkhpust", fa: "سرخپوست", format: "TT" },
  { family: "B Tabassom", fa: "تبسم", format: "TT" },
  { family: "B Tanab", fa: "طناب", format: "TT" },
  { family: "B Tawfig Outline", fa: "توفیق دورخط", format: "TT" },
  { family: "B Tir", fa: "تیر", format: "TT" },
  { family: "B Traffic", fa: "ترافیک", format: "TT" },
  { family: "B Vahid", fa: "وحید", format: "TT" },
  { family: "B Vosta", fa: "وستا", format: "TT" },
  { family: "B Yagut", fa: "یاقوت", format: "TT" },
  { family: "B Yas", fa: "یاس", format: "TT" },
  { family: "B Yekan+", fa: "یکان+", format: "TT" },
  { family: "B Zar", fa: "زر", format: "TT" },
  { family: "B Ziba", fa: "زیبا", format: "TT" },
  { family: "Mj_Abasan", fa: "Abasan", format: "TT" },
  { family: "Mj_Abdoullah", fa: "Abdoullah", format: "TT" },
  { family: "Mj_Adell", fa: "Adell", format: "TT" },
  { family: "Mj_Advertising Medium", fa: "Advertising Medium", format: "TT" },
  { family: "Mj_Afaaq", fa: "Afaaq", format: "TT" },
  { family: "Mj_Afrigha", fa: "Afrigha", format: "TT" },
  { family: "Mj_Afsoon", fa: "Afsoon", format: "TT" },
  { family: "Mj_Akbar", fa: "Akbar", format: "TT" },
  { family: "Mj_Alex", fa: "Alex", format: "TT" },
  { family: "Mj_Alphabet", fa: "Alphabet", format: "TT" },
  { family: "Mj_Aman", fa: "Aman", format: "TT" },
  { family: "Mj_AMina", fa: "AMina", format: "TT" },
  { family: "Mj_Annab", fa: "Annab", format: "TT" },
  { family: "Mj_Anoosh", fa: "Anoosh", format: "TT" },
  { family: "Mj_Aramco Bold", fa: "Aramco Bold", format: "TT" },
  { family: "Mj_Aref", fa: "Aref", format: "TT" },
  { family: "Mj_AridiKoufi", fa: "AridiKoufi", format: "TT" },
  { family: "Mj_AridiNaskh Plain", fa: "AridiNaskh Plain", format: "TT" },
  { family: "Mj_Art", fa: "Art", format: "TT" },
  { family: "Mj_Ashgar", fa: "Ashgar", format: "TT" },
  { family: "Mj_Asifa Bold", fa: "Asifa Bold", format: "TT" },
  { family: "Mj_AUres", fa: "AUres", format: "TT" },
  { family: "Mj_Badr Point", fa: "Badr Point", format: "TT" },
  { family: "Mj_Bamshad", fa: "Bamshad", format: "TT" },
  { family: "Mj_Barik", fa: "Barik", format: "TT" },
  { family: "Mj_Baseet", fa: "Baseet", format: "TT" },
  { family: "Mj_Bassam", fa: "Bassam", format: "TT" },
  { family: "Mj_Beirut", fa: "Beirut", format: "TT" },
  { family: "Mj_Bist", fa: "Bist", format: "TT" },
  { family: "Mj_Bita", fa: "Bita", format: "TT" },
  { family: "Mj_Black", fa: "Black", format: "TT" },
  { family: "Mj_Bold", fa: "Bold", format: "TT" },
  { family: "Mj_Bomba", fa: "Bomba", format: "TT" },
  { family: "Mj_Box", fa: "Box", format: "TT" },
  { family: "Mj_Cairo", fa: "Cairo", format: "TT" },
  { family: "Mj_Calligraph", fa: "Calligraph", format: "TT" },
  { family: "Mj_Cap Medium", fa: "Cap Medium", format: "TT" },
  { family: "Mj_Casablanca", fa: "Casablanca", format: "TT" },
  { family: "Mj_Classic", fa: "Classic", format: "TT" },
  { family: "Mj_colors'", fa: "colors'", format: "TT" },
  { family: "Mj_Contrast", fa: "Contrast", format: "TT" },
  { family: "Mj_Cordoba", fa: "Cordoba", format: "TT" },
  { family: "Mj_Curves", fa: "Curves", format: "TT" },
  { family: "Mj_Dalal", fa: "Dalal", format: "TT" },
  { family: "Mj_Dalghak", fa: "Dalghak", format: "TT" },
  { family: "Mj_Damaa Light", fa: "Damaa Light", format: "TT" },
  { family: "Mj_Damas", fa: "Damas", format: "TT" },
  { family: "Mj_Decorative Bold", fa: "Decorative Bold", format: "TT" },
  { family: "Mj_Diala", fa: "Diala", format: "TT" },
  { family: "Mj_Digital Arabia", fa: "Digital Arabia", format: "TT" },
  { family: "Mj_Dimona", fa: "Dimona", format: "TT" },
  { family: "Mj_Dinar One Medium", fa: "Dinar One Medium", format: "TT" },
  { family: "Mj_Dinar Two Medium", fa: "Dinar Two Medium", format: "TT" },
  { family: "Mj_Diwani Normal", fa: "Diwani Normal", format: "TT" },
  { family: "Mj_Domrol", fa: "Domrol", format: "TT" },
  { family: "Mj_Donia", fa: "Donia", format: "TT" },
  { family: "Mj_East Extra Mediom", fa: "East Extra Mediom", format: "TT" },
  { family: "Mj_Ebrahim", fa: "Ebrahim", format: "TT" },
  { family: "Mj_Egypt", fa: "Egypt", format: "TT" },
  { family: "Mj_Ekhlass", fa: "Ekhlass", format: "TT" },
  { family: "Mj_Elegant Medium", fa: "Elegant Medium", format: "TT" },
  { family: "Mj_Elit", fa: "Elit", format: "TT" },
  { family: "Mj_Extender", fa: "Extender", format: "TT" },
  { family: "Mj_Extender X-Slant", fa: "Extender X-Slant", format: "TT" },
  { family: "Mj_Extender X4", fa: "Extender X4", format: "TT" },
  { family: "Mj_Extender X4 Deeper", fa: "Extender X4 Deeper", format: "TT" },
  { family: "Mj_Extender X4 Super Fit", fa: "Extender X4 Super Fit", format: "TT" },
  { family: "Mj_Fantezy", fa: "Fantezy", format: "TT" },
  { family: "Mj_Farah", fa: "Farah", format: "TT" },
  { family: "Mj_Faraj", fa: "Faraj", format: "TT" },
  { family: "Mj_Farasha Mediom", fa: "Farasha Mediom", format: "TT" },
  { family: "Mj_Faraz", fa: "Faraz", format: "TT" },
  { family: "Mj_Fares Medium", fa: "Fares Medium", format: "TT" },
  { family: "Mj_Farsi Simple Normal", fa: "Farsi Simple Normal", format: "TT" },
  { family: "Mj_Faten", fa: "Faten", format: "TT" },
  { family: "Mj_Fikrah Light", fa: "Fikrah Light", format: "TT" },
  { family: "Mj_Flow", fa: "Flow", format: "TT" },
  { family: "Mj_Fonoon", fa: "Fonoon", format: "TT" },
  { family: "Mj_Fossil", fa: "Fossil", format: "TT" },
  { family: "Mj_Free", fa: "Free", format: "TT" },
  { family: "Mj_Freehand", fa: "Freehand", format: "TT" },
  { family: "Mj_Furat", fa: "Furat", format: "TT" },
  { family: "Mj_Future", fa: "Future", format: "TT" },
  { family: "Mj_Ghafeleh", fa: "Ghafeleh", format: "TT" },
  { family: "Mj_Ghalam-1", fa: "Ghalam-1", format: "TT" },
  { family: "Mj_Ghalam-2", fa: "Ghalam-2", format: "TT" },
  { family: "Mj_Ghods", fa: "Ghods", format: "TT" },
  { family: "Mj_Ghriba", fa: "Ghriba", format: "TT" },
  { family: "Mj_Granada", fa: "Granada", format: "TT" },
  { family: "Mj_Graphic", fa: "Graphic", format: "TT" },
  { family: "Mj_Hajar", fa: "Hajar", format: "TT" },
  { family: "Mj_Hammed", fa: "Hammed", format: "TT" },
  { family: "Mj_Hasoneh", fa: "Hasoneh", format: "TT" },
  { family: "Mj_Heritage One Bold", fa: "Heritage One Bold", format: "TT" },
  { family: "Mj_Heritage Two Bold", fa: "Heritage Two Bold", format: "TT" },
  { family: "Mj_Hesham Kufi", fa: "Hesham Kufi", format: "TT" },
  { family: "Mj_Hili Book", fa: "Hili Book", format: "TT" },
  { family: "Mj_Holool", fa: "Holool", format: "TT" },
  { family: "Mj_Hoor", fa: "Hoor", format: "TT" },
  { family: "Mj_ichbilia", fa: "ichbilia", format: "TT" },
  { family: "Mj_Jaleh", fa: "Jaleh", format: "TT" },
  { family: "Mj_Jamshid", fa: "Jamshid", format: "TT" },
  { family: "Mj_Jarida", fa: "Jarida", format: "TT" },
  { family: "Mj_Jordan", fa: "Jordan", format: "TT" },
  { family: "Mj_Joude", fa: "Joude", format: "TT" },
  { family: "Mj_Kaman", fa: "Kaman", format: "TT" },
  { family: "Mj_Karwad", fa: "Karwad", format: "TT" },
  { family: "Mj_Kayrawan", fa: "Kayrawan", format: "TT" },
  { family: "Mj_Khateeb", fa: "Khateeb", format: "TT" },
  { family: "Mj_Kids", fa: "Kids", format: "TT" },
  { family: "Mj_King 1", fa: "King 1", format: "TT" },
  { family: "Mj_King 2", fa: "King 2", format: "TT" },
  { family: "Mj_Kofi_Ahram", fa: "Kofi_Ahram", format: "TT" },
  { family: "Mj_Kofi_Modern", fa: "Kofi_Modern", format: "TT" },
  { family: "Mj_Koufiya", fa: "Koufiya", format: "TT" },
  { family: "Mj_Lab", fa: "Lab", format: "TT" },
  { family: "Mj_Lady Medium", fa: "Lady Medium", format: "TT" },
  { family: "Mj_Large", fa: "Large", format: "TT" },
  { family: "Mj_Lebanon", fa: "Lebanon", format: "TT" },
  { family: "Mj_Liner XL", fa: "Liner XL", format: "TT" },
  { family: "Mj_Liner Print-out", fa: "Liner Print-out", format: "TT" },
  { family: "Mj_Liner Screen", fa: "Liner Screen", format: "TT" },
  { family: "Mj_Lithium", fa: "Lithium", format: "TT" },
  { family: "Mj_Mahla", fa: "Mahla", format: "TT" },
  { family: "Mj_Mahsoon", fa: "Mahsoon", format: "TT" },
  { family: "Mj_Majd", fa: "Majd", format: "TT" },
  { family: "Mj_Majed", fa: "Majed", format: "TT" },
  { family: "Mj_Mandana", fa: "Mandana", format: "TT" },
  { family: "Mj_Mani", fa: "Mani", format: "TT" },
  { family: "Mj_Marpich", fa: "Marpich", format: "TT" },
  { family: "Mj_Mashtour", fa: "Mashtour", format: "TT" },
  { family: "Mj_Matin", fa: "Matin", format: "TT" },
  { family: "Mj_Mavaheb", fa: "Mavaheb", format: "TT" },
  { family: "Mj_Maveddat", fa: "Maveddat", format: "TT" },
  { family: "Mj_Mazen", fa: "Mazen", format: "TT" },
  { family: "Mj_Meem Medium", fa: "Meem Medium", format: "TT" },
  { family: "Mj_Meghdad", fa: "Meghdad", format: "TT" },
  { family: "Mj_Melika", fa: "Melika", format: "TT" },
  { family: "Mj_Metal", fa: "Metal", format: "TT" },
  { family: "Mj_Minaret", fa: "Minaret", format: "TT" },
  { family: "Mj_Modern", fa: "Modern", format: "TT" },
  { family: "Mj_Modern_1", fa: "Modern_1", format: "TT" },
  { family: "Mj_Modern_2", fa: "Modern_2", format: "TT" },
  { family: "Mj_Modern_3", fa: "Modern_3", format: "TT" },
  { family: "Mj_Moez", fa: "Moez", format: "TT" },
  { family: "Mj_Mohammad", fa: "Mohammad", format: "TT" },
  { family: "Mj_Moharram Bold", fa: "Moharram Bold", format: "TT" },
  { family: "Mj_Mokhtar", fa: "Mokhtar", format: "TT" },
  { family: "Mj_Moshfegh", fa: "Moshfegh", format: "TT" },
  { family: "Mj_Mousa", fa: "Mousa", format: "TT" },
  { family: "Mj_Nabigha Light", fa: "Nabigha Light", format: "TT" },
  { family: "Mj_Nadine", fa: "Nadine", format: "TT" },
  { family: "Mj_Najah 3D", fa: "Najah 3D", format: "TT" },
  { family: "Mj_Najm Medium", fa: "Najm Medium", format: "TT" },
  { family: "Mj_Nami", fa: "Nami", format: "TT" },
  { family: "Mj_Narrow Bold", fa: "Narrow Bold", format: "TT" },
  { family: "Mj_Naskhi", fa: "Naskhi", format: "TT" },
  { family: "Mj_Nasr", fa: "Nasr", format: "TT" },
  { family: "Mj_Nawal", fa: "Nawal", format: "TT" },
  { family: "Mj_Nawress", fa: "Nawress", format: "TT" },
  { family: "Mj_Nazila", fa: "Nazila", format: "TT" },
  { family: "Mj_Nazila 2", fa: "Nazila 2", format: "TT" },
  { family: "Mj_Neda", fa: "Neda", format: "TT" },
  { family: "Mj_Net", fa: "Net", format: "TT" },
  { family: "Mj_New Bold", fa: "New Bold", format: "TT" },
  { family: "Mj_Newspaper", fa: "Newspaper", format: "TT" },
  { family: "Mj_Nidal", fa: "Nidal", format: "TT" },
  { family: "Mj_Nil 1", fa: "Nil 1", format: "TT" },
  { family: "Mj_Nil 2", fa: "Nil 2", format: "TT" },
  { family: "Mj_Nil 3", fa: "Nil 3", format: "TT" },
  { family: "Mj_Nissabouri", fa: "Nissabouri", format: "TT" },
  { family: "Mj_Noor", fa: "Noor", format: "TT" },
  { family: "Mj_Normal", fa: "Normal", format: "TT" },
  { family: "Mj_Nova", fa: "Nova", format: "TT" },
  { family: "Mj_Ojan", fa: "Ojan", format: "TT" },
  { family: "Mj_Old", fa: "Old", format: "TT" },
  { family: "Mj_Omid", fa: "Omid", format: "TT" },
  { family: "Mj_Pakestan 1", fa: "Pakestan 1", format: "TT" },
  { family: "Mj_Parand", fa: "Parand", format: "TT" },
  { family: "Mj_Pashtu Bold", fa: "Pashtu Bold", format: "TT" },
  { family: "Mj_Pashtu Digital", fa: "Pashtu Digital", format: "TT" },
  { family: "Mj_Pashtu Star", fa: "Pashtu Star", format: "TT" },
  { family: "Mj_Petra", fa: "Petra", format: "TT" },
  { family: "Mj_Point", fa: "Point", format: "TT" },
  { family: "Mj_Promoter", fa: "Promoter", format: "TT" },
  { family: "Mj_Qantarat Extra Bold", fa: "Qantarat Extra Bold", format: "TT" },
  { family: "Mj_Qatar", fa: "Qatar", format: "TT" },
  { family: "Mj_Qertaj", fa: "Qertaj", format: "TT" },
  { family: "Mj_Rabie", fa: "Rabie", format: "TT" },
  { family: "Mj_Rafie", fa: "Rafie", format: "TT" },
  { family: "Mj_Rajab", fa: "Rajab", format: "TT" },
  { family: "Mj_Ramollah", fa: "Ramollah", format: "TT" },
  { family: "Mj_Rana", fa: "Rana", format: "TT" },
  { family: "Mj_Rashid", fa: "Rashid", format: "TT" },
  { family: "Mj_Saadi", fa: "Saadi", format: "TT" },
  { family: "Mj_Saeed", fa: "Saeed", format: "TT" },
  { family: "Mj_Sahafa", fa: "Sahafa", format: "TT" },
  { family: "Mj_Salem", fa: "Salem", format: "TT" },
  { family: "Mj_Samra", fa: "Samra", format: "TT" },
  { family: "Mj_Sanaa", fa: "Sanaa", format: "TT" },
  { family: "Mj_Sandbad", fa: "Sandbad", format: "TT" },
  { family: "Mj_Sattar", fa: "Sattar", format: "TT" },
  { family: "Mj_Saudi Arabia", fa: "Saudi Arabia", format: "TT" },
  { family: "Mj_Sayeh-1", fa: "Sayeh-1", format: "TT" },
  { family: "Mj_Sayeh-2", fa: "Sayeh-2", format: "TT" },
  { family: "Mj_Sazeh Bold", fa: "Sazeh Bold", format: "TT" },
  { family: "Mj_Serif", fa: "Serif", format: "TT" },
  { family: "Mj_Shablon", fa: "Shablon", format: "TT" },
  { family: "Mj_Shadow", fa: "Shadow", format: "TT" },
  { family: "Mj_Shafigh", fa: "Shafigh", format: "TT" },
  { family: "Mj_Shafigh 2", fa: "Shafigh 2", format: "TT" },
  { family: "Mj_Shafigh Mangle", fa: "Shafigh Mangle", format: "TT" },
  { family: "Mj_Shehab", fa: "Shehab", format: "TT" },
  { family: "Mj_Silicon", fa: "Silicon", format: "TT" },
  { family: "Mj_Sima", fa: "Sima", format: "TT" },
  { family: "Mj_Sina Drip", fa: "Sina Drip", format: "TT" },
  { family: "Mj_Slim High", fa: "Slim High", format: "TT" },
  { family: "Mj_Smooth Light", fa: "Smooth Light", format: "TT" },
  { family: "Mj_Soumer", fa: "Soumer", format: "TT" },
  { family: "Mj_Sozar", fa: "Sozar", format: "TT" },
  { family: "Mj_SS Three", fa: "SS Three", format: "TT" },
  { family: "Mj_Striked", fa: "Striked", format: "TT" },
  { family: "Mj_Sudan", fa: "Sudan", format: "TT" },
  { family: "Mj_Sudan Bold", fa: "Sudan Bold", format: "TT" },
  { family: "Mj_Susan", fa: "Susan", format: "TT" },
  { family: "Mj_Tafseer", fa: "Tafseer", format: "TT" },
  { family: "Mj_Tail Mediom", fa: "Tail Mediom", format: "TT" },
  { family: "Mj_Takhteh", fa: "Takhteh", format: "TT" },
  { family: "Mj_Talat", fa: "Talat", format: "TT" },
  { family: "Mj_Tasmeem", fa: "Tasmeem", format: "TT" },
  { family: "Mj_Tehran", fa: "Tehran", format: "TT" },
  { family: "Mj_Text Medium", fa: "Text Medium", format: "TT" },
  { family: "Mj_Thameen DemiBold", fa: "Thameen DemiBold", format: "TT" },
  { family: "Mj __ Tikeh", fa: "Mj __ Tikeh", format: "TT" },
  { family: "Mj_Tunisia", fa: "Tunisia", format: "TT" },
  { family: "Mj_TV Medium", fa: "TV Medium", format: "TT" },
  { family: "Mj_Two Medium", fa: "Two Medium", format: "TT" },
  { family: "Mj_Tye", fa: "Tye", format: "TT" },
  { family: "Mj_Typographer", fa: "Typographer", format: "TT" },
  { family: "Mj_Unique Bold", fa: "Unique Bold", format: "TT" },
  { family: "Mj_Unique Bold Expanded", fa: "Unique Bold Expanded", format: "TT" },
  { family: "Mj_Vafa", fa: "Vafa", format: "TT" },
  { family: "Mj_Vanilla", fa: "Vanilla", format: "TT" },
  { family: "Mj_Wafi", fa: "Wafi", format: "TT" },
  { family: "Mj_Wide Extra Italic", fa: "Wide Extra Italic", format: "TT" },
  { family: "Mj_Wide Extra", fa: "Wide Extra", format: "TT" },
  { family: "Mj_Wood", fa: "Wood", format: "TT" },
  { family: "Mj_Yalda", fa: "Yalda", format: "TT" },
  { family: "Mj_Zobeir", fa: "Zobeir", format: "TT" },
  { family: "Mj_Zohal", fa: "Zohal", format: "TT" },
  { family: "Mj_Zoheir", fa: "Zoheir", format: "TT" },
];

export function DesignPage() {
  return (
    <div className="design-page">
      <header className="design-toolbar">
        <div className="design-toolbar-brand">
          <span className="design-toolbar-mark" aria-hidden="true">
            <i className="bi bi-vector-pen" />
          </span>
          <div>
            <h1>طراحی</h1>
            <p>متن، منحنی و خروجی SVG</p>
          </div>
        </div>

        <div className="design-toolbar-groups">
          <div className="design-tool-group" role="group" aria-label="افزودن">
            <button className="design-tool-btn active" type="button" id="selectToolBtn" title="ابزار انتخاب — انتخاب و جابه‌جایی اشیا" aria-pressed="true">
              <i className="bi bi-cursor" />
              <span>انتخاب</span>
            </button>
            <button className="design-tool-btn" type="button" id="panToolBtn" title="دست (جابجایی صفحه)" aria-label="دست (جابجایی صفحه)" aria-pressed="false">
              <i className="bi bi-hand-index-thumb" />
              <span>دست</span>
            </button>
            <button className="design-tool-btn is-accent" type="button" id="addTextBoxBtn" title="ابزار متن (Artistic) — کلیک روی بوم" aria-pressed="false">
              <i className="bi bi-plus-lg" />
              <span>متن</span>
            </button>
            <button className="design-tool-btn" type="button" id="uploadSvgBtn" title="آپلود SVG">
              <i className="bi bi-upload" />
              <span>SVG</span>
            </button>
            <input id="designSvgFile" className="d-none" type="file" accept=".svg,image/svg+xml" />
            <button className="design-tool-btn" type="button" id="openSvgBtn" title="باز کردن SVG (پاک کردن صفحه و باز کردن فایل)">
              <i className="bi bi-folder2-open" />
              <span>باز کردن</span>
            </button>
            <input id="designOpenSvgFile" className="d-none" type="file" accept=".svg,image/svg+xml" />
          </div>

          <div className="design-tool-group" role="group" aria-label="اشکال">
            <button className="design-tool-btn" type="button" data-add-shape="rect" title="افزودن مستطیل">
              <i className="bi bi-square" />
              <span>مستطیل</span>
            </button>
            <button className="design-tool-btn" type="button" data-add-shape="ellipse" title="افزودن بیضی">
              <i className="bi bi-circle design-icon-ellipse" />
              <span>بیضی</span>
            </button>
            <button className="design-tool-btn" type="button" data-add-shape="circle" title="افزودن دایره">
              <i className="bi bi-circle" />
              <span>دایره</span>
            </button>
            <button className="design-tool-btn" type="button" data-add-shape="star" title="افزودن ستاره">
              <i className="bi bi-star" />
              <span>ستاره</span>
            </button>
            <button className="design-tool-btn" type="button" data-add-shape="pentagon" title="افزودن پنج‌ضلعی">
              <i className="bi bi-pentagon" />
              <span>۵ضلعی</span>
            </button>
            <button className="design-tool-btn" type="button" data-add-shape="triangle" title="افزودن مثلث">
              <i className="bi bi-triangle" />
              <span>مثلث</span>
            </button>
          </div>

          <div className="design-tool-group" role="group" aria-label="ابزار بوم">
            <button
              className="design-tool-btn"
              type="button"
              id="measureToolBtn"
              aria-pressed="false"
              title="اندازه‌گیری فاصله بین دو نقطه"
            >
              <i className="bi bi-rulers" />
              <span>خط کش</span>
            </button>
            <button className="design-tool-btn d-none" type="button" id="clearMeasureBtn" title="پاک کردن اندازه‌گیری">
              <i className="bi bi-eraser" />
              <span>پاک اندازه</span>
            </button>
          </div>

          <div className="design-tool-group" role="group" aria-label="ویرایش">
            <button className="design-tool-btn" type="button" id="undoDesignBtn" disabled title="بازگشت (Ctrl+Z)">
              <i className="bi bi-arrow-counterclockwise" />
              <span>بازگشت</span>
            </button>
            <button className="design-tool-btn" type="button" id="redoDesignBtn" disabled title="بازانجام (Ctrl+Y)">
              <i className="bi bi-arrow-clockwise" />
              <span>بازانجام</span>
            </button>
            <button className="design-tool-btn is-danger" type="button" id="deleteTextBoxBtn" disabled title="حذف انتخاب‌شده">
              <i className="bi bi-trash" />
              <span>حذف</span>
            </button>
            <button className="design-tool-btn" type="button" id="clearDesignBtn" title="پاکسازی همه (قابل بازگشت)">
              <i className="bi bi-x-circle" />
              <span>پاکسازی</span>
            </button>
          </div>

          <div className="design-tool-group design-tool-group-view" role="group" aria-label="نمایش">
            <div className="design-orient-group" role="group" aria-label="جهت ورق A4">
              <button
                type="button"
                id="pagePortraitBtn"
                className="is-active"
                aria-pressed="true"
                title="ورق A4 طولی"
              >
                طولی
              </button>
              <button type="button" id="pageLandscapeBtn" aria-pressed="false" title="ورق A4 عرضی">
                عرضی
              </button>
            </div>
            <label className="design-unit-field">
              <span>واحد</span>
              <select id="designUnitSelect" title="واحد اندازه‌گیری" aria-label="واحد اندازه‌گیری" defaultValue="mm">
                {/* <option value="px">px</option> */}
                <option value="mm">mm</option>
                <option value="cm">cm</option>
                <option value="m">m</option>
                <option value="in">in</option>
              </select>
            </label>
          </div>

          <div className="design-tool-group" role="group" aria-label="خروجی">
            <button className="design-tool-btn is-primary" type="button" id="exportSvgBtn" title="خروجی SVG">
              <span>خروجی</span>
              <i className="bi bi-download" />
            </button>
          </div>
        </div>
      </header>

      <div className="design-workspace">
        <aside className="design-panel">
          <section className="design-panel-section">
            <h2>لایه‌ها</h2>
            <div id="designBoxList" className="design-box-list" aria-label="فهرست آیتم‌های بوم" />
          </section>

          <section className="design-panel-section">
            <h2>ویژگی‌ها</h2>
            <div id="selectionHint" className="design-hint">
              یک لایه انتخاب کنید یا متن جدید بسازید.
            </div>

            <div id="designControls" className="design-controls is-disabled">
              <div className="design-control-text">
                <div className="design-field">
                  <label className="design-label" id="designFontLabel" htmlFor="designFontPickerBtn">
                    فونت
                  </label>
                  {/* Hidden <select> stays the value store for designnext/main.js; the picker below is the visible UI. */}
                  <select id="designFontSelect" className="design-select design-font-select-native" defaultValue="Vazir" tabIndex={-1} aria-hidden="true">
                    {DESIGN_FONTS.map((f) => (
                      <option key={f.family} value={f.family} data-fa={f.fa} data-format={f.format} data-legacy={f.legacy || undefined}>
                        {f.fa} ({f.family})
                      </option>
                    ))}
                  </select>
                  <div id="designFontPicker" className="design-font-picker">
                    <button
                      id="designFontPickerBtn"
                      type="button"
                      className="design-font-picker-btn"
                      aria-haspopup="listbox"
                      aria-expanded="false"
                      aria-labelledby="designFontLabel designFontPickerBtn"
                    >
                      <span className="design-font-picker-format" id="designFontPickerBtnFormat">TT</span>
                      <span className="design-font-picker-btn-name" id="designFontPickerBtnName">Vazir</span>
                      <i className="bi bi-chevron-down" aria-hidden="true" />
                    </button>
                    <div id="designFontPickerPanel" className="design-font-picker-panel" hidden>
                      <input
                        id="designFontPickerSearch"
                        className="design-input design-font-picker-search"
                        type="search"
                        placeholder="جستجوی فونت…"
                        autoComplete="off"
                        spellCheck={false}
                      />
                      <ul id="designFontPickerList" className="design-font-picker-list" role="listbox" aria-labelledby="designFontLabel" />
                    </div>
                  </div>
                </div>
                <div className="design-field">
                  <label className="design-label" htmlFor="designFontSizeInput">
                    اندازه
                  </label>
                  {/* Labels are pt for the user; value is written 1:1 to box.fontSize (CSS px). */}
                  <select id="designFontSizeInput" className="design-select" defaultValue="48" aria-label="اندازه فونت">
                    {FONT_SIZE_OPTIONS_PT.map((pt) => (
                      <option key={pt} value={String(pt)}>
                        {pt} pt
                      </option>
                    ))}
                  </select>
                </div>

                <div className="design-field">
                  <label className="design-label" htmlFor="designFontFile">
                    فونت سفارشی
                  </label>
                  <input
                    id="designFontFile"
                    className="design-file"
                    type="file"
                    accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2"
                  />
                  <p className="design-help">TTF، OTF یا WOFF را انتخاب کنید.</p>
                </div>

              </div>

              <div className="design-control-size" id="designSizeControls">
                <div className="design-field design-size-row flex-col!">
                  <div className="design-size-field">
                    <label className="design-label" htmlFor="designBoxWidth">
                      عرض
                    </label>
                    <div className="design-size-input-row">
                      <input
                        id="designBoxWidth"
                        className="design-value design-value-input"
                        type="number"
                        min="0"
                        step="0.1"
                        defaultValue="0"
                        aria-label="عرض"
                      />
                      <span id="designBoxWidthUnit" className="design-value-unit">
                        mm
                      </span>
                    </div>
                  </div>
                  <div className="design-size-field">
                    <label className="design-label" htmlFor="designBoxHeight">
                      ارتفاع
                    </label>
                    <div className="design-size-input-row">
                      <input
                        id="designBoxHeight"
                        className="design-value design-value-input"
                        type="number"
                        min="0"
                        step="0.1"
                        defaultValue="0"
                        aria-label="ارتفاع"
                      />
                      <span id="designBoxHeightUnit" className="design-value-unit">
                        mm
                      </span>
                    </div>
                  </div>
                </div>

                <div className="design-size-flip-row">
                  <button
                    className="design-size-flip-btn"
                    type="button"
                    id="flipHorizontalBtn"
                    title="آینه افقی"
                  >
                    آینه افقی
                  </button>
                  <button
                    className="design-size-flip-btn"
                    type="button"
                    id="flipVerticalBtn"
                    title="آینه عمودی"
                  >
                    آینه عمودی
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <div className="design-field">
                  <label className="design-label">
                    رنگ پر
                  </label>
                  <input id="designFillColor" className="d-none" type="color" defaultValue="#111827" />
                  <DesignColorPicker
                    inputId="designFillColor"
                    spectrumId="designFillSpectrum"
                    kind="fill"
                    ariaLabel="طیف رنگ پر"
                  />
                  <p className="design-help design-control-text">بخشی از متن را انتخاب کنید تا فقط همان بخش رنگ شود.</p>
                  <p className="design-help design-control-svg-only d-none">رنگ روی شکل انتخاب‌شده اعمال می‌شود.</p>
                </div>

                <div className="design-field">
                  <label className="design-label">
                    رنگ حاشیه
                  </label>
                  <input id="designStrokeColor" className="d-none" type="color" defaultValue="#111827" />
                  <StrokeColorPicker />
                </div>

                <div className="design-field">
                  <div className="design-label-row">
                    <label className="design-label" htmlFor="designStrokeWidthInput">
                      ضخامت حاشیه
                    </label>
                    <input
                      id="designStrokeWidthValue"
                      className="design-value design-value-input"
                      type="number"
                      min="0"
                      step="0.01"
                      defaultValue="0.02"
                      aria-label="ضخامت حاشیه"
                    />
                    <span id="designStrokeWidthUnit" className="design-value-unit">cm</span>
                  </div>
                  <input
                    id="designStrokeWidthInput"
                    className="design-range"
                    type="range"
                    min="0"
                    max="2"
                    step="0.01"
                    defaultValue="0"
                  />
                  <p className="design-help">ضخامت حاشیه؛ حاشیه همیشه بیرون شکل کشیده می‌شود.</p>
                </div>

                <div className="design-field">
                  <label className="design-label">گوشهٔ حاشیه</label>
                  <div className="design-orient-group" role="group" aria-label="نوع گوشهٔ حاشیه" style={{ gap: 6 }}>
                    <button type="button" data-stroke-join="miter" aria-pressed="false" title="گوشهٔ تیز (Miter)" data-title="گوشهٔ تیز (Miter)" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "4px 8px" }}>
                      <svg width="40" height="30" viewBox="0 0 40 30" aria-hidden="true">
                        <polyline points="8,27 20,5 32,27" fill="none" stroke="currentColor" strokeWidth="7" strokeLinejoin="miter" strokeMiterlimit="10" />
                        <polyline points="8,27 20,5 32,27" fill="none" stroke="#ffffff" strokeWidth="1" strokeLinejoin="miter" opacity="0.9" />
                      </svg>
                      <span style={{ fontSize: 11, lineHeight: 1.2 }}>تیز</span>
                    </button>
                    <button type="button" data-stroke-join="round" aria-pressed="false" title="گوشهٔ گرد (Round)" data-title="گوشهٔ گرد (Round)" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "4px 8px" }}>
                      <svg width="40" height="30" viewBox="0 0 40 30" aria-hidden="true">
                        <polyline points="8,27 20,5 32,27" fill="none" stroke="currentColor" strokeWidth="7" strokeLinejoin="round" />
                        <polyline points="8,27 20,5 32,27" fill="none" stroke="#ffffff" strokeWidth="1" strokeLinejoin="miter" opacity="0.9" />
                      </svg>
                      <span style={{ fontSize: 11, lineHeight: 1.2 }}>گرد</span>
                    </button>
                    <button type="button" data-stroke-join="bevel" aria-pressed="false" title="گوشهٔ پخ (Bevel)" data-title="گوشهٔ پخ (Bevel)" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "4px 8px" }}>
                      <svg width="40" height="30" viewBox="0 0 40 30" aria-hidden="true">
                        <polyline points="8,27 20,5 32,27" fill="none" stroke="currentColor" strokeWidth="7" strokeLinejoin="bevel" />
                        <polyline points="8,27 20,5 32,27" fill="none" stroke="#ffffff" strokeWidth="1" strokeLinejoin="miter" opacity="0.9" />
                      </svg>
                      <span style={{ fontSize: 11, lineHeight: 1.2 }}>پخ</span>
                    </button>
                  </div>
                  <div className="design-label-row">
                    <label className="design-label" htmlFor="designStrokeMiterLimit">حد تیزی (Miter limit)</label>
                    <input
                      id="designStrokeMiterLimit"
                      className="design-value design-value-input"
                      type="number"
                      min="1"
                      step="0.5"
                      defaultValue="4"
                      title="فقط برای گوشهٔ تیز (Miter) فعال است"
                      aria-label="حد تیزی گوشه"
                    />
                  </div>
                </div>
              </div>

              <div className="design-control-text">
                <div className="design-field">
                  <button className="design-action-btn" type="button" id="convertToCurvesBtn">
                    <i className="bi bi-bezier2" />
                    تبدیل به منحنی
                  </button>
                  <p className="design-help">بعد از تبدیل، فونت و ویرایش متن در دسترس نیست.</p>
                </div>
              </div>

              <div className="design-control-svg-only d-none">
                <div className="design-field">
                  <button className="design-action-btn" type="button" id="weldShapesBtn">
                    <i className="bi bi-union" />
                    جوش دادن (Weld)
                  </button>
                  <p className="design-help">شکل‌های انتخاب‌شده را به یک منحنی واحد تبدیل می‌کند.</p>
                </div>
                <div className="design-field">
                  <button className="design-action-btn" type="button" id="breakApartBtn">
                    <i className="bi bi-bounding-box" />
                    جدا کردن اجزا
                  </button>
                  <p className="design-help">قبل از جدا شدن، بدنهٔ حروف هم‌پوشان Weld می‌شود؛ فقط نقطه‌ها جدا می‌مانند.</p>
                </div>
                <div className="design-field">
                  <button className="design-action-btn" type="button" id="convertOutlineBtn">
                    <i className="bi bi-border-outer" />
                    تبدیل حاشیه به شکل
                  </button>
                  <p className="design-help">حاشیه را به یک شکل پر شده تبدیل می‌کند و از اصل برمی‌دارد.</p>
                </div>
              </div>
            </div>
          </section>

          <section className="design-panel-section design-panel-export">
            <h2>خروجی</h2>
            <div className="design-field mb-0">
              <label className="design-label" htmlFor="designFileName">
                نام فایل
              </label>
              <input id="designFileName" className="design-input" type="text" defaultValue="design" maxLength={80} />
            </div>
          </section>
        </aside>

        <section className="design-canvas-wrap">
          <div className="design-canvas-body">
            <div className="design-board" id="designBoard">
              <div id="designStage" className="design-stage" aria-label="بوم طراحی">
                <div id="designCanvasScaler" className="design-canvas-scaler">
                  <div id="designCanvas" className="design-canvas">
                    <div id="designPaper" className="design-paper" aria-hidden="true" />
                    <svg id="designMeasureLayer" className="design-measure-layer" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                      <line id="measureLine" x1="0" y1="0" x2="0" y2="0" className="d-none" />
                      <circle id="measurePointA" cx="0" cy="0" r="4" className="d-none" />
                      <circle id="measurePointB" cx="0" cy="0" r="4" className="d-none" />
                      <rect id="measureLabelBg" x="0" y="0" rx="4" ry="4" width="0" height="0" className="d-none" />
                      <text id="measureLabel" x="0" y="0" className="d-none" />
                    </svg>
                    <div id="designGuideX" className="design-guide design-guide-x d-none" />
                    <div id="designGuideY" className="design-guide design-guide-y d-none" />
                  </div>
                </div>
              </div>
            </div>
            <div id="designMeasureInfo" className="design-measure-info d-none" aria-live="polite" />
            <footer className="design-canvas-footer">
              <div id="designStatus" className="design-status" aria-live="polite" />
              <div className="design-canvas-footer-end">
                <div id="designPointerCoords" className="design-pointer-coords d-none" aria-hidden="true" />
                <div className="design-zoom-toolbar" role="group" aria-label="زوم سریع">
                  <button type="button" id="zoomOutFab" title="کوچک‌نمایی">
                    −
                  </button>
                  <button type="button" id="zoomResetFab" title="۱۰۰٪">
                    ۱۰۰٪
                  </button>
                  <button type="button" id="zoomInFab" title="بزرگ‌نمایی">
                    +
                  </button>
                </div>
              </div>
            </footer>
          </div>
        </section>
      </div>
    </div>
  );
}
