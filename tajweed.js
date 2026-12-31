/* Tajweed rules for Hafs from Asim, by the common Shatibiyyah way.
   Each rule: id, name, Arabic name, letters, what to do, examples [text, note].
   Ids are saved with progress, so do not change them. */
export const groups = [
  ["Noon with sukoon and tanween", "Tanween is the double vowel at the end of a word. Look at the letter that comes next.", [
    ["izhar", "Izhar: say it clearly", "إظهار", "ء ه ع ح غ خ", "Say the noon clearly, with no extra nasal sound, before these six throat letters.", [["مِنْ هَادٍ", ""], ["أَنْعَمْتَ", ""]]],
    ["idgham-g", "Idgham with ghunnah: merge with a nasal sound", "إدغام بغنة", "ي ن م و", "Merge the noon into the next letter and hold the nasal sound for 2 counts. This applies only across two words.", [["مَنْ يَقُولُ", "sounds like mayyaqoolu"]]],
    ["idgham", "Idgham without ghunnah: merge fully", "إدغام بغير غنة", "ل ر", "Merge the noon completely into the next letter, with no nasal sound.", [["مِنْ رَبِّهِمْ", "sounds like mirrabbihim"]]],
    ["izhar-m", "Exception: no merging inside one word", "إظهار مطلق", "و ي", "When the noon and the و or ي are in the same word, say the noon clearly. This happens in only four words: dunya, bunyan, qinwan and sinwan.", [["الدُّنْيَا", ""], ["قِنْوَانٌ", ""]]],
    ["iqlab", "Iqlab: change to meem", "إقلاب", "ب", "Change the noon into a light, hidden meem and hold the nasal sound for 2 counts. Many mushafs print a small م here.", [["مِنْ بَعْدِ", "sounds like mim ba'di"]]],
    ["ikhfa", "Ikhfa: hide it", "إخفاء", "ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك", "Say the noon between clear and merged, with a nasal sound for 2 counts. The nasal sound is heavy before heavy letters and light before light ones.", [["مِنْ قَبْلِ", ""], ["أَنْتُمْ", ""]]]
  ]],
  ["Meem with sukoon", "Look at the letter that comes after مْ.", [
    ["ikhfa-sh", "Ikhfa shafawi: hide it", "إخفاء شفوي", "ب", "Hide the meem lightly between the lips and hold the nasal sound for 2 counts.", [["تَرْمِيهِمْ بِحِجَارَةٍ", ""]]],
    ["idgham-sh", "Idgham shafawi: merge", "إدغام شفوي", "م", "Merge the two meems and hold the nasal sound for 2 counts.", [["لَهُمْ مَا", ""]]],
    ["izhar-sh", "Izhar shafawi: say it clearly", "إظهار شفوي", "all other letters", "Say the meem clearly, with no extra nasal sound. Take most care before و and ف, because they are close to it.", [["أَلَمْ تَرَ", ""], ["هُمْ فِيهَا", ""]]]
  ]],
  ["Ghunnah and qalqalah", "The nasal hold and the echo.", [
    ["ghunnah", "Noon or meem with shaddah", "غنة", "نّ مّ", "Always hold the nasal sound for 2 counts.", [["إِنَّ", ""], ["ثُمَّ", ""]]],
    ["qalqalah", "Qalqalah: a small echo", "قلقلة", "ق ط ب ج د", "When one of these has sukoon, let it bounce slightly without adding a vowel. The echo is light in the middle, stronger when you stop on the letter, and strongest when you stop on one with shaddah.", [["يَقْطَعُونَ", "light"], ["أَحَدٌ", "when you stop"], ["وَتَبَّ", "strongest, when you stop"]]]
  ]],
  ["Lam", "The name of Allah and the word al.", [
    ["lam-allah", "Lam in the name of Allah", "لام لفظ الجلالة", "الله", "Heavy after fatha or damma. Light after kasra.", [["هُوَ اللَّهُ", "heavy"], ["بِسْمِ اللَّهِ", "light"]]],
    ["lam-moon", "Moon letters: say the lam", "اللام القمرية", "ء ب ج ح خ ع غ ف ق ك م ه و ي", "Say the lam of ال clearly before these 14 letters.", [["الْقَمَرُ", "al-qamaru"]]],
    ["lam-sun", "Sun letters: do not say the lam", "اللام الشمسية", "ت ث د ذ ر ز س ش ص ض ط ظ ل ن", "Merge the lam of ال into these 14 letters, which then carry a shaddah.", [["الشَّمْسُ", "ash-shamsu"]]]
  ]],
  ["Heavy and light letters", "Heavy letters are said with a full mouth.", [
    ["heavy", "Always heavy", "تفخيم", "خ ص ض غ ط ق ظ", "Raise the back of the tongue for a full sound. An alif after one of these is heavy too.", [["قَالَ", ""], ["صِرَاطَ", ""]]],
    ["ra-heavy", "Ra: heavy", "راء مفخمة", "رَ رُ", "Heavy when it has fatha or damma, or when it has sukoon after a fatha or damma.", [["رَبِّ", ""], ["الْقُرْآنُ", ""]]],
    ["ra-light", "Ra: light", "راء مرققة", "رِ", "Light when it has kasra, or when it has sukoon after an original kasra in the same word. Also light when you stop on it after a ي with sukoon.", [["رِزْقًا", ""], ["فِرْعَوْنَ", ""], ["خَبِيرٌ", "when you stop"]]],
    ["ra-special", "Ra: special cases", "حالات خاصة", "رْ", "Ra with sukoon after kasra becomes heavy if a heavy letter without kasra follows in the same word. A few words can be read either way, so learn those from a teacher.", [["قِرْطَاسٍ", "heavy"]]]
  ]],
  ["Madd: lengthening", "The letters of madd are ا after fatha, و after damma and ي after kasra. One count is about the time of one short vowel. Where there is a choice, keep the same length all through your recitation.", [
    ["madd-tabii", "Natural madd: 2 counts", "مد طبيعي", "ا و ي", "A madd letter with no hamza or sukoon after it.", [["قَالَ", ""], ["يَقُولُ", ""], ["قِيلَ", ""]]],
    ["madd-badal", "Badal: 2 counts", "مد بدل", "ءَا", "A hamza comes before the madd letter.", [["آمَنُوا", ""]]],
    ["madd-iwad", "Iwad: 2 counts", "مد عوض", "ً", "When you stop on a double fatha, read it as a long a. This does not apply to ة, which becomes h.", [["عَلِيمًا", "stop as aleemaa"]]],
    ["madd-muttasil", "Connected madd: 4 or 5 counts", "مد واجب متصل", "ء", "A hamza follows the madd letter in the same word. If you stop on that hamza, 6 is also allowed.", [["جَاءَ", ""], ["السَّمَاءِ", ""]]],
    ["madd-munfasil", "Separated madd: 4 or 5 counts", "مد جائز منفصل", "ء", "The word ends with a madd letter and the next word starts with a hamza. Some other ways of reading Hafs use 2 counts, so follow your teacher.", [["إِنَّا أَعْطَيْنَاكَ", ""]]],
    ["madd-arid", "Madd when stopping: 2, 4 or 6 counts", "مد عارض للسكون", "", "You stop on a word, and a madd letter comes just before its last letter.", [["الْعَالَمِينَ", "when you stop"]]],
    ["madd-leen", "Leen when stopping: 2, 4 or 6 counts", "مد لين", "وْ يْ", "You stop on a word where و or ي with sukoon, after a fatha, comes just before the last letter.", [["خَوْفٍ", "when you stop"], ["قُرَيْشٍ", "when you stop"]]],
    ["madd-lazim", "Necessary madd: 6 counts", "مد لازم", "", "A permanent sukoon or a shaddah follows the madd letter. It is also found in some of the separate letters that open surahs.", [["الضَّالِّينَ", ""], ["الم", "lam and meem, 6 counts each"]]],
    ["madd-silah", "Silah: the ha meaning him or it", "مد صلة", "هُ هِ", "When this ha is between two vowelled letters, lengthen it by 2 counts. If a hamza follows, lengthen it by 4 or 5. A small و or ي is often printed. There are a few exceptions.", [["إِنَّهُ كَانَ", "2 counts"], ["مَالَهُ أَخْلَدَهُ", "4 or 5 counts"]]]
  ]],
  ["Merging similar letters", "When the first letter has sukoon.", [
    ["idgham-same", "The same letter twice", "إدغام متماثلين", "", "Merge the first into the second. A madd letter is not merged.", [["اضْرِبْ بِعَصَاكَ", ""]]],
    ["idgham-place", "Letters from the same place", "إدغام متجانسين", "ت د ط · ث ذ ظ · ب م", "Merge in the known cases, such as د into ت. Your mushaf usually shows it with a shaddah on the second letter.", [["قَدْ تَبَيَّنَ", "sounds like qattabayyana"]]],
    ["idgham-near", "Letters from close places", "إدغام متقاربين", "ل ر · ق ك", "Lam merges into ra. Qaf merges into kaf in one word of Surah Al-Mursalat.", [["قُلْ رَبِّ", "sounds like qurrabbi"]]]
  ]],
  ["Stopping", "Signs differ between prints. The key at the back of your own mushaf comes first.", [
    ["stop-how", "How to stop", "كيفية الوقف", "", "Drop the last short vowel or double vowel. Double fatha becomes a long a, and ة becomes h.", [["رَحْمَةٌ", "stop as rahmah"]]],
    ["stop-signs", "Signs in most mushafs", "علامات الوقف", "", "", [["م", "you must stop"], ["لا", "do not stop here"], ["ج", "stop or continue, both equal"], ["قلى", "stopping is better"], ["صلى", "continuing is better"], ["∴ ∴", "stop at one of the two, not both"]]],
    ["stop-indopak", "Extra signs in Indian and Pakistani prints", "علامات أخرى", "", "", [["ط", "a full stop, better to stop"], ["ز", "stopping is allowed, continuing is better"], ["ص", "stop only if you need a breath"]]],
    ["saktah", "Saktah: a short silence", "سكتة", "س", "Pause briefly without taking a breath, then continue.", [["سكتة", "the word printed at the place"]]]
  ]],
  ["Empty space (Jawf)", "1 place. The open space of the mouth and throat.", [
    ["m-jawf", "The three madd letters", "الجوف", "ا و ي", "Only when they lengthen a sound: ا after fatha, و with sukoon after damma, ي with sukoon after kasra. The sound flows on the air and touches no fixed point.", []]
  ], "makharij"],
  ["Throat (Halq)", "3 places, 6 letters.", [
    ["m-th1", "Deepest part of the throat", "أقصى الحلق", "ء ه", "The part closest to the chest.", []],
    ["m-th2", "Middle of the throat", "وسط الحلق", "ع ح", "", []],
    ["m-th3", "Nearest part of the throat", "أدنى الحلق", "غ خ", "The part closest to the mouth.", []]
  ], "makharij"],
  ["Tongue (Lisan)", "10 places, 18 letters, from the back of the tongue to the tip.", [
    ["m-t1", "Back of the tongue", "أقصى اللسان", "ق", "The very back of the tongue rises to the soft part of the roof of the mouth.", []],
    ["m-t2", "Back of the tongue, a little forward", "أقصى اللسان", "ك", "Just in front of the place of ق.", []],
    ["m-t3", "Middle of the tongue", "وسط اللسان", "ج ش ي", "The middle of the tongue rises to the roof of the mouth. This is the ي that is not a madd letter.", []],
    ["m-t4", "Side of the tongue", "حافة اللسان", "ض", "One side of the tongue, or both, presses against the upper back teeth. The left side is easier for most people.", []],
    ["m-t5", "Front edge of the tongue", "أدنى حافة اللسان", "ل", "The front edges and tip of the tongue touch the gums of the upper front teeth.", []],
    ["m-t6", "Tip of the tongue", "طرف اللسان", "ن", "The tip touches the gums, a little below the place of ل.", []],
    ["m-t7", "Tip of the tongue, near its top", "طرف اللسان", "ر", "Close to the place of ن, using slightly more of the top of the tongue.", []],
    ["m-t8", "Tip with the roots of the upper front teeth", "طرف اللسان", "ط د ت", "", []],
    ["m-t9", "Tip just above the lower front teeth", "طرف اللسان", "ص ز س", "A narrow gap is left for the air, which makes the whistling sound.", []],
    ["m-t10", "Tip with the edges of the upper front teeth", "طرف اللسان", "ظ ذ ث", "The tip comes to the edges of the teeth.", []]
  ], "makharij"],
  ["Lips (Shafatan)", "2 places, 4 letters.", [
    ["m-lip1", "Lower lip with the upper front teeth", "بطن الشفة السفلى", "ف", "The inside of the lower lip meets the edges of the upper front teeth.", []],
    ["m-lip2", "Both lips", "الشفتان", "ب م و", "The lips close for ب and م. They round without closing for و, when it is not a madd letter.", []]
  ], "makharij"],
  ["Nose (Khayshoom)", "1 place.", [
    ["m-nose", "The nasal sound, ghunnah", "الخيشوم", "ن م", "The sound of ghunnah comes from here. The letters ن and م themselves come from the tongue and the lips.", []]
  ], "makharij"],

  ["Breath", "Does the breath flow or stop?", [
    ["s-hams", "Hams: the breath flows", "همس", "ف ح ث ه ش خ ص س ك ت", "Say these 10 letters with a flow of breath. They are collected in the phrase below.", [["فَحَثَّهُ شَخْصٌ سَكَتَ", "to remember them"]]],
    ["s-jahr", "Jahr: the breath is held", "جهر", "ء ا ب ج د ذ ر ز ض ط ظ ع غ ق ل م ن و ي", "The opposite of hams. The other 19 letters.", []]
  ], "sifat"],
  ["Sound", "Does the sound stop, flow, or something between?", [
    ["s-shiddah", "Shiddah: the sound stops", "شدة", "ء ج د ق ط ب ك ت", "The sound is shut off at the letter. 8 letters.", [["أَجِدْ قَطٍ بَكَتْ", "to remember them"]]],
    ["s-tawassut", "Tawassut: in between", "توسط", "ل ن ع م ر", "The sound neither stops fully nor flows fully. 5 letters. It is also called bayniyyah.", [["لِنْ عُمَرْ", "to remember them"]]],
    ["s-rakhawah", "Rakhawah: the sound flows", "رخاوة", "ا ث ح خ ذ ز س ش ص ض ظ غ ف ه و ي", "The opposite of shiddah. The other 16 letters.", []]
  ], "sifat"],
  ["Raising the tongue", "This is what makes a letter heavy or light.", [
    ["s-istila", "Isti'la: the back of the tongue rises", "استعلاء", "خ ص ض غ ط ق ظ", "These 7 letters are always heavy.", [["خُصَّ ضَغْطٍ قِظْ", "to remember them"]]],
    ["s-istifal", "Istifal: the tongue stays low", "استفال", "ء ا ب ت ث ج ح د ذ ر ز س ش ع ف ك ل م ن ه و ي", "The opposite of isti'la. The other 22 letters are light, except that ا, ر and the ل of Allah are sometimes heavy.", []]
  ], "sifat"],
  ["Closing the tongue", "Does the tongue press up to the roof of the mouth?", [
    ["s-itbaq", "Itbaq: the tongue closes up", "إطباق", "ص ض ط ظ", "The tongue rises and closes towards the roof of the mouth. These 4 are the heaviest letters.", []],
    ["s-infitah", "Infitah: the tongue stays open", "انفتاح", "ء ا ب ت ث ج ح خ د ذ ر ز س ش ع غ ف ق ك ل م ن ه و ي", "The opposite of itbaq. The other 25 letters.", []]
  ], "sifat"],
  ["Ease", "This pair is about how easily letters come out. It does not change how you recite.", [
    ["s-idhlaq", "Idhlaq: quick and easy", "إذلاق", "ف ر م ن ل ب", "6 letters from the tip of the tongue or the lips.", [["فِرَّ مِنْ لُبٍّ", "to remember them"]]],
    ["s-ismat", "Ismat: less easy", "إصمات", "ء ا ت ث ج ح خ د ذ ز س ش ص ض ط ظ ع غ ق ك ه و ي", "The opposite of idhlaq. The other 23 letters.", []]
  ], "sifat"],
  ["Qualities with no opposite", "7 extra qualities that only some letters have.", [
    ["s-safir", "Safir: whistling", "صفير", "ص ز س", "A sharp sound like a whistle.", []],
    ["s-qalqalah", "Qalqalah: echo", "قلقلة", "ق ط ب ج د", "A small bounce when the letter has sukoon.", [["قُطْبُ جَدٍ", "to remember them"]]],
    ["s-leen", "Leen: softness", "لين", "و ي", "When they have sukoon after a fatha, they come out softly and easily.", [["خَوْفٍ", ""], ["بَيْتٍ", ""]]],
    ["s-inhiraf", "Inhiraf: leaning", "انحراف", "ل ر", "The sound leans away from its own place.", []],
    ["s-takrir", "Takrir: trembling", "تكرير", "ر", "The tip of the tongue tends to tremble. Learn this one to avoid it: do not roll the ر many times.", []],
    ["s-tafashshi", "Tafashshi: spreading", "تفشي", "ش", "The air spreads through the mouth.", []],
    ["s-istitalah", "Istitalah: stretching", "استطالة", "ض", "The sound stretches along the side of the tongue.", []]
  ], "sifat"]
];

/* Where a typed rule probably belongs: the first line that matches wins. The person can change it. */
export const guess = [
  [/makhr?a[a-z]*j|makhar|articulation|مخرج|مخارج/i, "makharij"], [/sifa|sifat|hams|jahr|shiddah|rakha|isti.?la|istifal|itbaq|infitah|idhlaq|ismat|safir|safeer|tafash|istital|inhiraf|takr[ei]+r|صفات|صفة/i, "sifat"],
  [/shafa|meem sa|meem with|شفوي/i, 1], [/madd|leen|silah|مد /i, 5], [/waqf|stop|saktah|وقف|سكت/i, 7], [/noon|nun |tanw|izhar|ith-?har|ikhfa|iqlab|idgh?am|إظهار|إخفاء|إقلاب|إدغام|تنوين/i, 0],
  [/qalqal|ghunn|قلقلة|غنة/i, 2], [/\bra\b|\braa\b|heavy|light|tafkh|tarq|تفخيم|ترقيق/i, 4], [/\blam\b|laam|sun letter|moon letter|shamsi|qamari|لام/i, 3]
];
