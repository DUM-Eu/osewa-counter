import { useMemo, useRef, useState } from "react";
import {
  INPUT_STYLES,
  PHRASES,
  SITE_URL,
  buildShareText,
  calculateStats,
  formatNumber,
  normalizeInputs,
  type InputStyleId,
  type PhraseId,
  type CalculationInput,
} from "./calc";
import "./App.css";

function verdictThemeClass(dailyCount: number): string {
  if (dailyCount <= 3) return "verdict-fresh";
  if (dailyCount <= 5) return "verdict-npc";
  return "verdict-shachiku";
}

function App() {
  const [startAgeInput, setStartAgeInput] = useState<string>("22");
  const [currentAgeInput, setCurrentAgeInput] = useState<string>("25");
  const [retireAgeInput, setRetireAgeInput] = useState<string>("65");
  const [dailyCountInput, setDailyCountInput] = useState<string>("10");
  const [workDaysInput, setWorkDaysInput] = useState<string>("240");
  const [phraseId, setPhraseId] = useState<PhraseId>("standard");
  const [inputStyleId, setInputStyleId] = useState<InputStyleId>("predict");
  const [submitted, setSubmitted] = useState<CalculationInput | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const resultsRef = useRef<HTMLElement | null>(null);

  const phrase = PHRASES.find((p) => p.id === phraseId) ?? PHRASES[1];
  const inputStyle =
    INPUT_STYLES.find((s) => s.id === inputStyleId) ?? INPUT_STYLES[1];

  const handleCalculate = () => {
    const next = normalizeInputs({
      startAgeInput,
      currentAgeInput,
      retireAgeInput,
      dailyCountInput,
      workDaysInput,
      phrase,
      inputStyle,
    });

    setStartAgeInput(String(next.startAge));
    setCurrentAgeInput(String(next.currentAge));
    setRetireAgeInput(String(next.retireAge));
    setDailyCountInput(String(next.dailyCount));
    setWorkDaysInput(String(next.workDays));
    setCopied(false);
    setSubmitted(next);

    window.requestAnimationFrame(() => {
      if (window.matchMedia("(max-width: 768px)").matches) {
        resultsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    });
  };

  const stats = useMemo(
    () => (submitted ? calculateStats(submitted) : null),
    [submitted],
  );

  const shareText = stats ? buildShareText(stats) : "";
  const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;

  const handleCopy = async () => {
    if (!shareText) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      } else {
        throw new Error("clipboard unavailable");
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const area = document.createElement("textarea");
      area.value = shareText;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(area);
      if (ok) {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  const maxMilestone = stats
    ? Math.max(...stats.milestones.map((m) => m.value), 1)
    : 1;
  const progressPercent =
    stats && stats.lifetimeCount > 0
      ? Math.round((stats.elapsedCount / stats.lifetimeCount) * 100)
      : 0;

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">生涯お世話計算機</p>
        <h1>
          <span>あなたは一体何回</span>
          <span>「いつもお世話になっております。」</span>
          <span>を送るのだろうか。</span>
        </h1>
        <p className="subtitle">
          人生で送信するビジネス挨拶の回数・文字数・失われる時間を可視化する「生涯お世話計算機」
        </p>
      </header>

      <section className="card" aria-labelledby="input-heading">
        <h2 id="input-heading">条件を入力</h2>
        <p className="caption">
          自分の働き方に合わせて数値を入力し、「計算する」を押してください。
        </p>

        <div className="field-grid field-grid-3">
          <label className="field">
            <span>働き始めた年齢</span>
            <input
              type="number"
              inputMode="numeric"
              value={startAgeInput}
              onChange={(e) => setStartAgeInput(e.target.value)}
              placeholder="22"
            />
          </label>
          <label className="field">
            <span>現在の年齢</span>
            <input
              type="number"
              inputMode="numeric"
              value={currentAgeInput}
              onChange={(e) => setCurrentAgeInput(e.target.value)}
              placeholder="25"
            />
          </label>
          <label className="field">
            <span>引退予定年齢</span>
            <input
              type="number"
              inputMode="numeric"
              value={retireAgeInput}
              onChange={(e) => setRetireAgeInput(e.target.value)}
              placeholder="65"
            />
          </label>
        </div>

        <div className="field-grid field-grid-2">
          <label className="field">
            <span>1営業日あたりの送信回数</span>
            <input
              type="number"
              inputMode="numeric"
              value={dailyCountInput}
              onChange={(e) => setDailyCountInput(e.target.value)}
              placeholder="10"
            />
          </label>
          <label className="field">
            <span>年間の営業日数</span>
            <input
              type="number"
              inputMode="numeric"
              value={workDaysInput}
              onChange={(e) => setWorkDaysInput(e.target.value)}
              placeholder="240"
            />
          </label>
        </div>

        <fieldset className="choice-group">
          <legend>フレーズ選択</legend>
          <div className="choice-list">
            {PHRASES.map((option) => (
              <label
                key={option.id}
                className={`choice ${phraseId === option.id ? "is-selected" : ""}`}
              >
                <input
                  type="radio"
                  name="phrase"
                  value={option.id}
                  checked={phraseId === option.id}
                  onChange={() => setPhraseId(option.id)}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="choice-group">
          <legend>入力スタイル</legend>
          <div className="choice-list choice-list-3">
            {INPUT_STYLES.map((option) => (
              <label
                key={option.id}
                className={`choice ${inputStyleId === option.id ? "is-selected" : ""}`}
              >
                <input
                  type="radio"
                  name="input-style"
                  value={option.id}
                  checked={inputStyleId === option.id}
                  onChange={() => setInputStyleId(option.id)}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <button type="button" className="btn btn-primary" onClick={handleCalculate}>
          {stats ? "再計算する" : "計算する"}
        </button>
      </section>

      {stats && submitted && (
        <section
          className="results"
          ref={resultsRef}
          aria-labelledby="results-heading"
        >
          <div className="card">
            <h2 id="results-heading">あなたの生涯「お世話」試算</h2>
            <p className="summary">
              {stats.startAge}歳から{stats.retireAge}歳までの{stats.totalYears}
              年間で、あなたは生涯に {formatNumber(stats.lifetimeCount)}{" "}
              回この挨拶を送信する見込みです（うち{stats.currentAge}
              歳以降の残りは {formatNumber(stats.remainingCount)} 回）。
            </p>
            <div className="metrics">
              <article className="metric">
                <p className="metric-label">生涯の送信回数</p>
                <p className="metric-value">
                  {formatNumber(stats.lifetimeCount)}回
                </p>
                <p className="metric-detail">
                  年間 {formatNumber(stats.annualCount)}回
                </p>
              </article>
              <article className="metric">
                <p className="metric-label">これからの残り回数</p>
                <p className="metric-value">
                  {formatNumber(stats.remainingCount)}回
                </p>
                <p className="metric-detail">残り {stats.remainingYears}年</p>
              </article>
              <article className="metric">
                <p className="metric-label">生涯の総文字数</p>
                <p className="metric-value">{formatNumber(stats.totalChars)}字</p>
                <p className="metric-detail">1回 {stats.phrase.chars}文字</p>
              </article>
              <article className="metric">
                <p className="metric-label">入力に消える時間</p>
                <p className="metric-value">{stats.totalHours.toFixed(1)}時間</p>
                <p className="metric-detail">
                  8時間労働で {stats.totalWorkDaysLost.toFixed(1)}日分
                </p>
              </article>
            </div>
          </div>

          <div className="card">
            <h2>いろんなものに換算すると</h2>
            <ul className="convert-list">
              <li>
                <p className="convert-lead">
                  <span aria-hidden="true">📝</span>
                  原稿用紙
                </p>
                <p className="convert-title">
                  400字詰め原稿用紙 {formatNumber(stats.genkoPages)} 枚分
                </p>
                <p className="convert-detail">
                  文庫本（約10万字）に換算すると {stats.bunkoBooks.toFixed(1)}{" "}
                  冊分
                </p>
              </li>
              <li>
                <p className="convert-lead">
                  <span aria-hidden="true">⌨️</span>
                  打鍵数
                </p>
                <p className="convert-title">
                  累計 {formatNumber(stats.totalKeystrokes)} 回のキー入力
                </p>
                <p className="convert-detail">
                  1打鍵2cmとすると指の移動距離は約{" "}
                  {stats.fingerDistanceKm.toFixed(1)} km
                </p>
              </li>
              <li>
                <p className="convert-lead">
                  <span aria-hidden="true">💴</span>
                  人件費換算
                </p>
                <p className="convert-title">
                  約 {formatNumber(stats.wageCostYen)} 円分の「お世話代」
                </p>
                <p className="convert-detail">
                  年収450万円（時給約2,340円）で入力時間を換算した目安
                </p>
              </li>
              <li>
                <p className="convert-lead">
                  <span aria-hidden="true">📈</span>
                  これまでの消化
                </p>
                <p className="convert-title">
                  すでに {formatNumber(stats.elapsedCount)} 回を送信済み
                </p>
                <p className="convert-detail">
                  {stats.lifetimeCount > 0
                    ? `生涯進捗 ${progressPercent}%`
                    : "0%"}
                </p>
                <div
                  className="progress"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progressPercent}
                  aria-label="生涯進捗"
                >
                  <span
                    className="progress-bar"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </li>
            </ul>

            <aside
              className={`verdict ${verdictThemeClass(submitted.dailyCount)}`}
              aria-labelledby="verdict-heading"
            >
              <h2 id="verdict-heading">そんなあなたは、、、</h2>
              <p className="verdict-title">{stats.verdict.title}</p>
              <p className="verdict-message">{stats.verdict.message}</p>
            </aside>
          </div>

          {stats.milestones.length > 0 && (
            <div className="card">
              <h2>年代別の累計送信回数</h2>
              <p className="caption">いまのペースを続けた場合の累計推移です。</p>
              <ul className="chart">
                {stats.milestones.map((milestone, index) => (
                  <li key={milestone.label} className="chart-row">
                    <span className="chart-label">{milestone.label}</span>
                    <span className="chart-track">
                      <span
                        className={`chart-bar ${index === stats.milestones.length - 1 ? "is-emphasis" : ""}`}
                        style={{
                          width: `${Math.max(6, (milestone.value / maxMilestone) * 100)}%`,
                        }}
                      />
                    </span>
                    <span className="chart-value">{milestone.display}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="card">
            <h2>Xシェア用テキスト</h2>
            <p className="caption">そのままポストに貼り付けられる結果文です。</p>
            <blockquote className="quote">{shareText}</blockquote>
            <div className="share-actions">
              <button
                type="button"
                className="btn btn-primary btn-copy"
                onClick={handleCopy}
              >
                {copied ? "コピーしました" : "シェア文をコピー"}
              </button>
              <a
                className="btn btn-x"
                href={tweetUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Xでポストする
              </a>
            </div>
          </div>
        </section>
      )}

      <footer className="footer">
        <p>{SITE_URL.replace("https://", "")}</p>
      </footer>
    </div>
  );
}

export default App;
