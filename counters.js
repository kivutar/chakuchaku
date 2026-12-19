(function initializeCounters(global) {
  "use strict";

  // Four digits per Japanese unit. Keep integers exact through the 兆 group.
  const digits = ["", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"];
  const powers = ["", "じゅう", "ひゃく", "せん"];
  const groups = ["", "まん", "おく", "ちょう"];
  const irregular = {
    300: "さんびゃく", 600: "ろっぴゃく", 800: "はっぴゃく",
    3000: "さんぜん", 8000: "はっせん"
  };

  function numeral(value) {
    if (typeof value === "number" && !Number.isSafeInteger(value)) throw new RangeError("Unsafe quantity");
    let n = BigInt(value);
    if (n <= 0n || n >= 10000n ** BigInt(groups.length)) throw new RangeError("Invalid quantity");
    let kana = "";
    let kanji = "";
    for (let group = 0; n > 0n; group++, n /= 10000n) {
      const chunk = Number(n % 10000n);
      if (!chunk) continue;
      let sound = "";
      let text = "";
      for (let place = 3; place >= 0; place--) {
        const unit = 10 ** place;
        const digit = Math.floor(chunk / unit) % 10;
        if (!digit) continue;
        const omitOne = digit === 1 && place > 0 && !(place === 3 && group > 0);
        text += (omitOne ? "" : "〇一二三四五六七八九"[digit]) + (place ? "〇十百千"[place] : "");
        sound += irregular[digit * unit] ||
          (digit === 1 && place === 3 && group > 0 ? "いっせん" : (omitOne ? "" : digits[digit]) + powers[place]);
      }
      if (group === 3) sound = sound.replace(/いち$/u, "いっ").replace(/はち$/u, "はっ").replace(/じゅう$/u, "じゅっ");
      kana = sound + groups[group] + kana;
      kanji = text + (group ? "〇万億兆"[group] : "") + kanji;
    }
    return { kana, kanji };
  }

  // First two labels are singular and plural. Other forms are accepted on recall.
  // Limits govern sampling, not the ability to compose a quantity.
  const units = {
    冊: ["さつ", 9999, "book|books|volume|volumes", "livre|livres|ouvrage|ouvrages|volume|volumes"],
    匹: ["ひき", 99, "small animal|small animals|animal|animals", "petit animal|petits animaux|animal|animaux"],
    本: ["ほん", 999, "long object|long objects|long thin object|long thin objects|long item|long items|bottle|bottles|pen|pens|pencil|pencils",
      "objet long|objets longs|objets longs et fins|objet long et fin|objet cylindrique long|objets cylindriques longs|bouteille|bouteilles|stylo|stylos|crayon|crayons"],
    枚: ["まい", 9999, "sheet of paper|sheets of paper|sheet|sheets|flat objects|flat items|flat object|flat item",
      "feuille de papier|feuilles de papier|feuille|feuilles|objet plat|objets plats"],
    個: ["こ", 999, "small object|small objects|small item|small items|item|items|object|objects|piece|pieces",
      "petit objet|petits objets|objet|objets|pièce|pièces"],
    台: ["だい", 9999, "vehicle|vehicles|car|cars|machine|machines", "véhicule|véhicules|voiture|voitures|machine|machines"],
    人: ["にん", 9000000000, "person|people|persons", "personne|personnes|gens"],
    円: ["えん", 9999999999999, "yen|yen|yens|¥|jpy", "yen|yens|¥|jpy"],
    杯: ["はい", 30, "cup|cups|glass|glasses|cupful|cupfuls|drink|drinks", "tasse|tasses|verre|verres|boisson|boissons"],
    軒: ["けん", 999, "house|houses|building|buildings", "maison|maisons|bâtiment|bâtiments"],
    歳: ["さい", 110, "year old|years old|year of age|years of age|yo", "an|ans|an d’âge|ans d’âge"],
    分: ["ふん", 59, "minute|minutes|min|mins", "minute|minutes|min"],
    時: ["じ", 12, "o’clock|o’clock|oclock|:00", "h|h|heure|heures"],
    時間: ["じかん", 48, "hour|hours|hr|hrs|h", "heure|heures|h"],
    回: ["かい", 999, "time|times|occurrence|occurrences", "fois|fois|occurrence|occurrences"],
    度: ["ど", 45, "degree|degrees|°|°c|occurrence|occurrences", "degré|degrés|°|°c|occurrence|occurrences"],
    階: ["かい", 99, "floor|floors|level|levels", "étage|étages|niveau|niveaux"],
    建て: ["かいだて", 60, "storey|storeys|story|stories|floor|floors", "étage|étages"],
    番: ["ばん", 999, "number|numbers|no|#", "numéro|numéros|n°"],
    日: ["にち", 31, "day|days", "jour|jours"],
    週間: ["しゅうかん", 52, "week|weeks", "semaine|semaines"],
    か月: ["かげつ", 36, "month|months", "mois|mois"],
    月: ["がつ", 12, "month|months", "mois|mois"],
    年: ["ねん", 99, "year|years|yr|yrs", "an|ans|année|années"],
    代: ["だい", 90, "age group|age groups", "tranche d’âge|tranches d’âge"]
  };
  const dayNames = ["", "ついたち", "ふつか", "みっか", "よっか", "いつか", "むいか", "なのか", "ようか",
    "ここのか", "とおか"];
  const dates = { 14: "じゅうよっか", 20: "はつか", 24: "にじゅうよっか" };
  const hSounds = { 匹: ["びき", "ぴき"], 本: ["ぼん", "ぽん"], 杯: ["ばい", "ぱい"] };

  // Each variant retains the boundary for partial credit. Lexicalized readings
  // (はたち, ついたち, etc.) are learnt as a whole.
  function readings(unit, value, calendar = false) {
    const { kana, kanji } = numeral(value);
    const n = Number(BigInt(value) % 10000n);
    const last = n % 10;
    const base = units[unit][0];
    const variants = [];
    function add(stem, ending = base) {
      variants.push({ stem, ending, reading: stem + ending });
    }
    function replace(tail, replacement, ending) {
      add(kana.slice(0, -tail.length) + replacement, ending);
    }
    const exact = BigInt(value) < 10000n;
    if (unit === "人" && exact && (n === 1 || n === 2)) {
      add(n === 1 ? "ひと" : "ふた", "り");
    } else if (unit === "日" && exact && (dayNames[n] || dates[n])) {
      const reading = n === 1 && !calendar ? "いちにち" : dayNames[n] || dates[n];
      if (reading === "ついたち") add(reading, "");
      else if (reading === "いちにち") add("いち");
      else add(reading.slice(0, -1), "か");
      if (n === 14 || n === 20 || n === 24) add(kana);
    } else if (unit === "月" && exact) {
      add(({ 4: "し", 7: "しち", 9: "く" })[n] || kana);
      if (n === 7) add(kana);
    } else if (["時", "時間"].includes(unit) && [4, 7, 9].includes(last)) {
      replace(digits[last], ({ 4: "よ", 7: "しち", 9: "く" })[last]);
      if (last === 7) add(kana);
    } else if (last === 4 && ["人", "年", "円"].includes(unit)) {
      replace("よん", "よ");
    } else if (last === 9 && ["日", "年"].includes(unit)) {
      if (unit === "年") add(kana);
      replace("きゅう", "く");
    } else if (unit === "日" && last === 7) {
      replace("なな", "しち");
      add(kana);
    } else {
      const h = hSounds[unit];
      const k = ["個", "回", "階", "建て", "か月", "軒"].includes(unit);
      const s = ["冊", "歳", "週間"].includes(unit);
      const minute = unit === "分";
      const hundred = n % 1000 !== 0 && n % 100 === 0;
      const ten = n % 100 !== 0 && last === 0;
      const voiced = last === 3 || kana.endsWith("せん") || kana.endsWith("まん");
      const hard = h ? h[1] : minute ? "ぷん" : base;
      if (unit === "歳" && exact && n === 20) add("はたち", "");
      if ((h || k || s || minute) && ten) {
        replace("じゅう", "じゅっ", hard);
        replace("じゅう", "じっ", hard);
      } else if ((h || k || s || minute) && (last === 1 || last === 8 || (last === 6 && !s))) {
        replace(digits[last], ({ 1: "いっ", 6: "ろっ", 8: "はっ" })[last], hard);
        if (last === 8 && unit !== "歳") add(kana);
      } else if (hundred && (h || k || minute)) {
        replace("く", "っ", hard);
        if (h) add(kana);
      } else if (h && voiced) {
        add(kana, h[0]);
      } else if (minute && (voiced || last === 4)) {
        add(kana, "ぷん");
        add(kana);
      } else if (voiced && ["軒", "階", "建て"].includes(unit)) {
        add(kana, base.replace(/^か/u, "が").replace(/^け/u, "げ"));
        if (unit !== "軒") add(kana);
      } else {
        add(kana);
        if (last === 7) replace("なな", "しち");
        if (unit === "人" && last === 9) replace("きゅう", "く");
      }
    }
    for (const { stem, ending } of variants.slice()) {
      if (stem.startsWith("せん")) add("いっ" + stem, ending);
      if (stem.startsWith("いっせん")) add(stem.slice(2), ending);
    }
    return { kana, kanji, variants, written: kanji + (unit === "建て" ? "階建て" : unit) };
  }

  function ordinal(n, fr) {
    if (fr) return n + (n === 1 ? "er" : "e");
    const suffix = n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10];
    return n + (suffix || "th");
  }

  function labels(unit, value, calendar, locale) {
    const fr = locale === "fr";
    const n = Number(value);
    const count = new Intl.NumberFormat(locale).format(value);
    const names = units[unit][fr ? 3 : 2].split("|");
    const alternatives = names.map((word) => count + " " + word);
    let primary = alternatives[n === 1 ? 0 : 1];
    let secondary = "";
    let cue = "";
    switch (unit) {
      case "円":
        alternatives.push("¥" + count);
        break;
      case "回":
      case "度":
        if (unit === "回") {
          cue = fr ? "Répétition" : "Repetition";
        } else {
          secondary = count + (fr ? " fois" : n === 1 ? " time" : " times");
          alternatives.push(secondary);
        }
        if (!fr && n <= 2) alternatives.push(n === 1 ? "once" : "twice");
        break;
      case "階":
        cue = fr ? "Dans un immeuble" : "In a building";
        primary = ordinal(n, fr) + (fr ? " étage" : " floor");
        alternatives.push(fr ? "étage " + count : "floor " + count);
        alternatives.push(ordinal(n, fr));
        break;
      case "建て":
        primary = fr ? "immeuble de " + count + (n === 1 ? " étage" : " étages") : count + "-storey building";
        alternatives.push(count + "-story building", "bâtiment de " + count + " étages");
        break;
      case "番":
        primary = (fr ? "numéro " : "number ") + count;
        secondary = ordinal(n, fr);
        alternatives.push("#" + count, "n° " + count, "no " + count, secondary,
          (fr ? "le " : "the ") + secondary);
        if (fr) alternatives.push("la " + (n === 1 ? "1re" : secondary));
        if (fr && n === 1) alternatives.push("1re", "1ère", "la 1ère");
        break;
      case "歳":
        if (fr) primary += " (âge)";
        break;
      case "年":
        if (fr) primary += " (durée)";
        break;
      case "時":
        alternatives.push(count + ":00", count + "h00");
        break;
      case "時間":
        if (fr) primary += " (durée)";
        break;
      case "日":
        cue = calendar ? (fr ? "Date" : "Calendar") : (fr ? "Durée" : "Duration");
        if (calendar) {
          primary = fr ? "le " + (n === 1 ? "1er" : count) + " du mois" : ordinal(n, false) + " of the month";
          alternatives.length = 0;
          alternatives.push(ordinal(n, fr), "le " + count, "le " + ordinal(n, true),
            "le " + ordinal(n, true) + " du mois", "the " + ordinal(n, false),
            "the " + ordinal(n, false) + " of the month", ordinal(n, true) + " jour du mois",
            "day " + count, "jour " + count);
        }
        break;
      case "月":
        primary = new Intl.DateTimeFormat(locale, { month: "long" }).format(new Date(2020, n - 1, 1));
        alternatives.length = 0;
        alternatives.push((fr ? "mois " : "month ") + count,
          ordinal(n, fr) + (fr ? " mois" : " month"), "mois de " + primary);
        break;
      case "代": {
        cue = fr ? "Âge" : "Age";
        primary = fr ? "de " + n + " à " + (n + 9) + " ans" : "in one’s " + n + "s";
        alternatives.length = 0;
        alternatives.push(n + "s", n + "-" + (n + 9) + " ans", n + " à " + (n + 9) + " ans",
          n + "-" + (n + 9), "in my " + n + "s", "in their " + n + "s");
        const decade = fr
          ? ["", "adolescence", "vingtaine", "trentaine", "quarantaine", "cinquantaine", "soixantaine"][n / 10]
          : ["", "teens", "twenties", "thirties", "forties", "fifties", "sixties", "seventies", "eighties", "nineties"][n / 10];
        if (decade && fr) alternatives.push(decade, (n === 10 ? "l’" : "la ") + decade);
        if (decade && !fr) alternatives.push(decade, "in my " + decade, "in their " + decade, "in one’s " + decade);
        break;
      }
      case "台":
        cue = "Transport";
        break;
    }
    return { primary, secondary, cue, alternatives: [primary, ...alternatives] };
  }

  function normalize(value) {
    return value.normalize("NFKC").toLowerCase().trim().normalize("NFD")
      .replace(/\p{Mark}/gu, "").replace(/['’()]/gu, "").replace(/(\d)eme\b/gu, "$1e")
      .replace(/(\d)[ ,.](?=\d{3}(?:\D|$))/gu, "$1")
      .replace(/(\d)\s*[-–]\s*(?=\d)/gu, "$1~")
      .replace(/(?<=\d)-(?=[a-z])/gu, "").replace(/\s+/gu, "");
  }

  function gradeTranslation(quantity, answer) {
    const { unit, value, calendar } = quantity;
    const input = normalize(answer.replace(/[.!?。！？]+\s*$/u, ""));
    if (!input) return [false, false];
    const matches = (n) => ["fr", "en"].some((locale) =>
      labels(unit, n, calendar, locale).alternatives.some((alias) => normalize(alias) === input));
    if (matches(value)) return [true, true];
    const numbers = input.match(/\d+/gu) || [];
    if (numbers.length === 1 && numbers[0] === String(value)) return [true, false];
    // Counter credit requires a complete translation of another quantity.
    // Named months, decades and repetitions can have no digits at all.
    if (!numbers.length) {
      const max = { 月: 12, 代: 90, 回: 2, 度: 2 }[unit] || 0;
      const step = unit === "代" ? 10 : 1;
      for (let n = step; n <= max; n += step) {
        if (matches(n)) return [false, true];
      }
      return [false, false];
    }
    const n = Number(numbers[0]);
    const valid = Number.isSafeInteger(n) && n > 0 && (scalable.has(unit) || n <= units[unit][1]) &&
      (unit !== "代" || n % 10 === 0);
    return [false, valid && matches(n)];
  }

  function normalizeReading(answer) {
    return answer.normalize("NFKC").replace(/\s/gu, "").replace(/[。.!?]+$/u, "")
      .replace(/[ァ-ヶ]/gu, (kana) => String.fromCharCode(kana.charCodeAt(0) - 96));
  }

  // Recover a candidate number one four-digit group at a time. The forward
  // generator verifies the entire reading, including sound changes.
  const placeValues = [1000, 100, 10, 1].map((place) =>
    digits.slice(1).map((_, i) => {
      const value = (i + 1) * place;
      return { value, kana: numeral(value).kana };
    })
  );
  placeValues.at(-1).push({ value: 4, kana: "よ" }, { value: 7, kana: "しち" }, { value: 9, kana: "く" });
  const uncontracted = {
    いっ: "いち", ろっ: "ろく", はっ: "はち", じっ: "じゅう", じゅっ: "じゅう", ゃっ: "ゃく"
  };

  function parseGroup(sound) {
    let rest = sound.replace(/^いっせん/u, "せん")
      .replace(/(いっ|ろっ|はっ|じっ|じゅっ|ゃっ)$/u, (end) => uncontracted[end]);
    let n = 0;
    for (const choices of placeValues) {
      const match = choices.find(({ kana }) => rest.startsWith(kana));
      if (!match) continue;
      rest = rest.slice(match.kana.length);
      n += match.value;
    }
    return rest ? undefined : n;
  }

  function parseNumeral(stem) {
    let value = 0n;
    for (let group = groups.length - 1; group >= 0; group--) {
      const index = group ? stem.indexOf(groups[group]) : stem.length;
      if (index < 0) continue;
      const chunk = parseGroup(stem.slice(0, index));
      if (chunk === undefined || (group && !chunk)) return;
      value += BigInt(chunk) * 10000n ** BigInt(group);
      stem = stem.slice(index + groups[group].length);
    }
    return value;
  }

  function matchesOtherQuantity({ unit, calendar }, input) {
    const matches = (n) => readings(unit, n, calendar).variants.some((v) => v.reading === input);
    // Native readings such as ふたり and はたち have no regular numeral stem.
    if (unit === "人" && (matches(1) || matches(2))) return true;
    if (unit === "歳" && matches(20)) return true;
    if (unit === "日" || unit === "月" || unit === "代") {
      const step = unit === "代" ? 10 : 1;
      for (let n = step; n <= units[unit][1]; n += step) {
        if (matches(n)) return true;
      }
      return false;
    }
    for (const ending of endings) {
      if (!input.endsWith(ending)) continue;
      const n = parseNumeral(input.slice(0, -ending.length));
      if (n && matches(n)) return true;
    }
    return false;
  }

  function gradeReading(quantity, input) {
    if (!/^[ぁ-ゖ]+$/u.test(input)) return [false, false];
    const { variants, kana, unit } = quantity;
    if (variants.some((v) => v.reading === input)) return [true, true];
    // Isolate the ending before comparing numbers (いち and いちまん differ).
    const stems = new Set([kana, ...variants.map((v) => v.stem)]);
    // A different counter can change the number's sound, e.g. いっぽん vs いちまい.
    const number = [...stems].some((stem) => input === stem ||
      (input.startsWith(stem) && endings.has(input.slice(stem.length)))) ||
      Object.keys(units).some((other) => other !== unit &&
        readings(other, quantity.value, quantity.calendar).variants.some((v) => v.reading === input));
    return [number, !number && matchesOtherQuantity(quantity, input)];
  }

  const endings = new Set([...Object.values(units).map(([base]) => base),
    ...Object.values(hSounds).flat(), "げん", "がい", "がいだて", "り", "ぷん", "か"]);

  function gradeAnswer(exercise, answer) {
    const writing = exercise.direction === global.JlptN5Vocabulary.directions.translationToJapanese;
    const input = writing ? normalizeReading(answer) : "";
    const [number, counter] = writing
      ? gradeReading(exercise.quantity, input)
      : gradeTranslation(exercise.quantity, answer);
    return {
      expectedAnswer: exercise.solution,
      form: exercise.quantity.variants.find((v) => v.reading === input) || exercise.quantity.variants[0],
      correct: number && counter,
      outcome: number && counter ? "good" : "again",
      counting: {
        value: exercise.quantity.value,
        number: number ? "good" : "again",
        counter: counter ? "good" : "again"
      }
    };
  }

  const ranges = [[1, 10], [11, 99], [100, 999], [1000, 9999], [10000, 99999999], [100000000, 9999999999999]];
  const tricky = [1, 3, 4, 6, 8, 10, 11, 14, 17, 19, 20, 24, 30, 40, 60, 80, 100, 300, 600, 800,
    1000, 1200, 3000, 8000, 8600, 10000, 100000, 10000000, 100000000, 1000000000000];

  // An explicit choice can request unusually large collections. Calendar,
  // age and clock questions stay within their meaningful limits.
  const scalable = new Set(["冊", "匹", "本", "個", "枚", "杯", "台", "軒", "回", "番", "人", "円"]);

  function fits(unit, stage, manual = false) {
    return (manual && scalable.has(unit)) || ranges[stage][0] <= units[unit][1];
  }

  function adaptiveStage(attempts, maxStage = ranges.length - 1) {
    // Successful small calendar questions must not promote a learner past 万.
    let stage = 0;
    let score = 0;
    for (const { counting } of attempts) {
      if (counting.value < ranges[stage][0] || counting.value > ranges[stage][1]) continue;
      score += counting.number === "good" ? 1 : -2;
      if (score >= 4 && stage < maxStage) {
        stage++;
        score = 0;
      } else if (score <= -4 && stage > 0) {
        stage--;
        score = 0;
      }
      score = Math.max(-3, Math.min(4, score));
    }
    return stage;
  }

  function sample(unit, stage, random, manual) {
    const [min, limit] = ranges[stage];
    const max = manual && scalable.has(unit) ? limit : Math.min(limit, units[unit][1]);
    const pick = (list) => list[Math.floor(random() * list.length)];
    if (unit === "代") return stage === 0 ? 10 : 10 * (2 + Math.floor(random() * 8));
    const special = tricky.filter((n) => n >= min && n <= max);
    if (special.length && random() < 0.35) return pick(special);
    if (stage === 0) return 1 + Math.floor(random() * max);
    // Sample by magnitude; prices and populations usually have round figures.
    const exponent = pick(Array.from({ length: String(max).length }, (_, i) => i)
      .filter((i) => 10 ** (i + 1) > min));
    const start = Math.max(min, 10 ** exponent);
    const end = Math.min(max, 10 ** (exponent + 1) - 1);
    const value = start + Math.floor(random() * (end - start + 1));
    const step = stage >= 4 ? 10 ** Math.max(0, exponent - 2) : 1;
    if (step > 1 && random() < 0.25) {
      // Include gaps and counter changes in large numbers without turning
      // every question into a long transcription.
      return Math.floor(value / step) * step + value % 10;
    }
    return Math.floor(value / step) * step;
  }

  function compose(card, value, direction, locale, calendar = false) {
    const unit = card.term.slice(1);
    const forms = readings(unit, value, calendar);
    const { primary, secondary, cue } = labels(unit, value, calendar, locale);
    const reading = forms.variants[0].reading;
    const production = direction === global.JlptN5Vocabulary.directions.translationToJapanese;
    const prompt = production && unit === "本"
      ? new Intl.NumberFormat(locale).format(value) + (locale === "fr" ? " bouteille" : " bottle") + (value === 1 ? "" : "s")
      : primary;
    return {
      id: `count-${card.vocabularyId}-${value}-${calendar ? "date-" : ""}${direction}`,
      section: "vocabulary", vocabularyId: card.vocabularyId, partOfSpeech: "counter",
      term: card.term, meaning: !production && secondary ? primary + " / " + secondary : prompt, reading, locale, direction,
      prompt: production ? prompt : reading,
      solution: production ? reading : prompt,
      quantity: { unit, value, calendar, cue: production ? "" : cue, ...forms }
    };
  }

  function generate(cards, { history = [], locale = "en", stage, random = Math.random, now = Date.now(),
    vocabularyCards = {}, maxStage = ranges.length - 1, previous } = {}) {
    const attempts = history.filter((a) => a.counting && a.section === "vocabulary");
    const auto = stage === undefined;
    const candidates = cards.filter((card) => card.partOfSpeech === "counter" && units[card.term.slice(1)]);
    if (!candidates.length) return;
    // Apply the ceiling while replaying ratings, otherwise a hidden higher
    // stage ignores every mistake at the highest available level.
    const ceiling = ranges.findLastIndex((_, i) => i <= maxStage &&
      candidates.some((card) => fits(card.term.slice(1), i)));
    let target = auto ? adaptiveStage(attempts, ceiling) : stage;
    if (auto && target > 0 && random() < 0.25) target = Math.floor(random() * target);
    const manual = !auto && candidates.length === 1;
    const pool = candidates.filter((card) => fits(card.term.slice(1), target, manual));
    if (!pool.length) return;
    // Keep free practice varied and revisit problem counters after a short gap.
    const recent = attempts.slice(-5);
    const scored = pool.map((card) => {
      const id = card.vocabularyId;
      const due = Date.parse(vocabularyCards[id]?.due) <= now;
      const missed = recent.some((a) => a.vocabularyId === id && a.counting.counter === "again");
      const justSeen = [previous?.vocabularyId, ...recent.slice(-2).map((a) => a.vocabularyId)].includes(id);
      return { card, score: random() + (due ? 0.4 : 0) + (missed ? 0.6 : 0) - (justSeen ? 2 : 0) };
    });
    const card = scored.sort((a, b) => b.score - a.score)[0].card;
    const unit = card.term.slice(1);
    const last = attempts.findLast((a) => a.vocabularyId === card.vocabularyId);
    if (auto && unit === "代" && target === 0 && last?.counting.value === 10) target = 1;
    let value = sample(unit, target, random, manual);
    for (let i = 0; i < 6 && (value === last?.counting.value || value === previous?.quantity?.value); i++) {
      value = sample(unit, target, random, manual);
    }
    const { directions, getNextDirection } = global.JlptN5Vocabulary;
    const direction = attempts.at(-1)?.direction === directions.translationToJapanese
      ? directions.japaneseToTranslation
      : attempts.length ? directions.translationToJapanese : getNextDirection(history);
    return compose(card, value, direction, locale, unit === "日" && random() < 0.5);
  }

  global.JlptN5Counters = Object.freeze({ numeral, readings, ranges, fits, compose, generate, gradeAnswer, adaptiveStage });
})(globalThis);
