export type PhraseId = "short" | "standard" | "full";
export type InputStyleId = "manual" | "predict" | "dict";

export interface PhraseOption {
  id: PhraseId;
  label: string;
  text: string;
  chars: number;
  keystrokes: number;
}

export interface InputStyleOption {
  id: InputStyleId;
  label: string;
  secondsPerSend: number;
}

export const PHRASES: PhraseOption[] = [
  {
    id: "short",
    label: "お世話になっております。（12字）",
    text: "お世話になっております。",
    chars: 12,
    keystrokes: 26,
  },
  {
    id: "standard",
    label: "いつもお世話になっております。（15字）",
    text: "いつもお世話になっております。",
    chars: 15,
    keystrokes: 33,
  },
  {
    id: "full",
    label: "〇〇様＋いつもお世話〜（20字）",
    text: "〇〇様\nいつもお世話になっております。",
    chars: 20,
    keystrokes: 44,
  },
];

export const INPUT_STYLES: InputStyleOption[] = [
  { id: "manual", label: "毎回手打ち（約8秒）", secondsPerSend: 8 },
  { id: "predict", label: "予測変換（約4秒）", secondsPerSend: 4 },
  { id: "dict", label: "辞書登録（約1.5秒）", secondsPerSend: 1.5 },
];

export interface CalculationInput {
  startAge: number;
  currentAge: number;
  retireAge: number;
  dailyCount: number;
  workDays: number;
  phrase: PhraseOption;
  inputStyle: InputStyleOption;
}

export interface Verdict {
  title: string;
  message: string;
}

export interface Milestone {
  label: string;
  value: number;
  display: string;
}

export interface CalculationStats {
  startAge: number;
  currentAge: number;
  retireAge: number;
  totalYears: number;
  remainingYears: number;
  annualCount: number;
  lifetimeCount: number;
  elapsedCount: number;
  remainingCount: number;
  totalChars: number;
  genkoPages: number;
  bunkoBooks: number;
  totalHours: number;
  totalWorkDaysLost: number;
  wageCostYen: number;
  totalKeystrokes: number;
  fingerDistanceKm: number;
  milestones: Milestone[];
  phrase: PhraseOption;
  verdict: Verdict;
}

export const HOURLY_WAGE_YEN = 2340; // 年収450万円・年間1,920時間換算
export const SITE_URL = "https://dum-eu.github.io/osewa-counter/";
export const SHARE_HASHTAG = "#生涯お世話計算機";

export function getVerdict(dailyCount: number): Verdict {
  if (dailyCount <= 3) {
    return {
      title: "平社員レベル",
      message: "どんどん練度を高めましょう。",
    };
  }
  if (dailyCount <= 5) {
    return {
      title: "NPC（Non-Player Character）",
      message:
        "本当にお世話になっている身近な人に、感謝の気持ちを伝えましょう。お花を添えることでNPCからの脱却も期待できます。",
    };
  }
  return {
    title: "社畜Lv.100",
    message:
      "顧客への気遣いより自分の身体を労りましょう。湯船にゆっくり浸かると良いでしょう。",
  };
}

export function parseNonNegative(raw: string, fallback: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return n;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function formatNumber(n: number): string {
  return Math.round(n).toLocaleString("ja-JP");
}

export function normalizeInputs(raw: {
  startAgeInput: string;
  currentAgeInput: string;
  retireAgeInput: string;
  dailyCountInput: string;
  workDaysInput: string;
  phrase: PhraseOption;
  inputStyle: InputStyleOption;
}): CalculationInput {
  const startAge = clamp(parseNonNegative(raw.startAgeInput, 22), 15, 70);
  const retireAge = clamp(
    parseNonNegative(raw.retireAgeInput, 65),
    startAge + 1,
    90,
  );
  const currentAge = clamp(
    parseNonNegative(raw.currentAgeInput, 25),
    startAge,
    retireAge,
  );
  const dailyCount = clamp(parseNonNegative(raw.dailyCountInput, 10), 0, 500);
  const workDays = clamp(parseNonNegative(raw.workDaysInput, 240), 1, 365);

  return {
    startAge,
    currentAge,
    retireAge,
    dailyCount,
    workDays,
    phrase: raw.phrase,
    inputStyle: raw.inputStyle,
  };
}

export function calculateStats(submitted: CalculationInput): CalculationStats {
  const {
    startAge,
    currentAge,
    retireAge,
    dailyCount,
    workDays,
    phrase: targetPhrase,
    inputStyle: targetStyle,
  } = submitted;

  const totalYears = retireAge - startAge;
  const elapsedYears = currentAge - startAge;
  const remainingYears = retireAge - currentAge;

  const annualCount = dailyCount * workDays;
  const lifetimeCount = annualCount * totalYears;
  const elapsedCount = annualCount * elapsedYears;
  const remainingCount = annualCount * remainingYears;

  const totalChars = lifetimeCount * targetPhrase.chars;
  const genkoPages = totalChars / 400;
  const bunkoBooks = totalChars / 100000;

  const totalSeconds = lifetimeCount * targetStyle.secondsPerSend;
  const totalHours = totalSeconds / 3600;
  const totalWorkDaysLost = totalHours / 8;
  const wageCostYen = totalHours * HOURLY_WAGE_YEN;

  const totalKeystrokes = lifetimeCount * targetPhrase.keystrokes;
  const fingerDistanceKm = (totalKeystrokes * 0.02) / 1000;

  const milestoneAges = [30, 40, 50, 60, retireAge].filter(
    (age, idx, arr) =>
      age > startAge && age <= retireAge && arr.indexOf(age) === idx,
  );
  const milestones = milestoneAges.map((age) => {
    const count = annualCount * (age - startAge);
    return {
      label: age === retireAge ? "引退時" : `${age}歳`,
      value: Math.round(count),
      display: `${formatNumber(count)}回`,
    };
  });

  return {
    startAge,
    currentAge,
    retireAge,
    totalYears,
    remainingYears,
    annualCount,
    lifetimeCount,
    elapsedCount,
    remainingCount,
    totalChars,
    genkoPages,
    bunkoBooks,
    totalHours,
    totalWorkDaysLost,
    wageCostYen,
    totalKeystrokes,
    fingerDistanceKm,
    milestones,
    phrase: targetPhrase,
    verdict: getVerdict(dailyCount),
  };
}

export function buildShareText(stats: CalculationStats): string {
  return `私は人生で「${stats.phrase.text.replace("\n", " ")}」を約${formatNumber(stats.lifetimeCount)}回送るらしい。（引退まで残り約${formatNumber(stats.remainingCount)}回）\n\n判定：${stats.verdict.title}\n・総文字数：文庫本${stats.bunkoBooks.toFixed(1)}冊分\n・入力だけで消える人生：${stats.totalHours.toFixed(1)}時間\n\nあなたは一体、何回この言葉を送るのだろうか。\n\n${SITE_URL}\n${SHARE_HASHTAG}`;
}
