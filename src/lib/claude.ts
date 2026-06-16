import type { StudyRecord, CardProgress, Card, AIOptimizationResult } from '../types';

const CLAUDE_API_KEY = import.meta.env.VITE_CLAUDE_API_KEY;
const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';

interface ClaudeMessage {
  role: 'user' | 'assistant';
  content: string;
}

async function callClaude(messages: ClaudeMessage[], maxTokens = 1024): Promise<string> {
  if (!CLAUDE_API_KEY) {
    throw new Error('Claude API key is not configured');
  }

  const response = await fetch(CLAUDE_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': CLAUDE_API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: maxTokens,
      messages,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Claude API error: ${error.error?.message || response.statusText}`);
  }

  const data = await response.json();
  return data.content[0].text;
}

/**
 * Generate flashcards from text using Claude AI
 */
export async function generateCardsFromText(
  text: string,
  deckTitle: string,
  count = 10
): Promise<Array<{ front: string; back: string; hint?: string }>> {
  const prompt = `以下のテキストから、「${deckTitle}」というデッキ用のフラッシュカードを${count}枚作成してください。

テキスト:
${text}

以下のJSON形式で返してください（他のテキストは不要）:
[
  {
    "front": "問題や用語",
    "back": "答えや説明",
    "hint": "ヒント（省略可）"
  }
]

重要:
- 重要な概念、用語、事実を中心に出題してください
- 問題は明確で答えやすい形式にしてください
- 日本語で作成してください`;

  const responseText = await callClaude([{ role: 'user', content: prompt }], 2048);

  // Extract JSON from response
  const jsonMatch = responseText.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error('Failed to parse AI response');
  }

  return JSON.parse(jsonMatch[0]);
}

/**
 * Optimize study intervals using Claude AI
 * Analyzes user's study history and suggests personalized EF adjustments
 */
export async function optimizeStudyIntervals(
  cards: Card[],
  progressMap: Map<string, CardProgress>,
  recentRecords: StudyRecord[]
): Promise<AIOptimizationResult> {
  // Prepare study data summary for AI
  const studyData = cards.slice(0, 20).map((card) => {
    const progress = progressMap.get(card.id);
    const cardRecords = recentRecords.filter((r) => r.card_id === card.id);
    const avgQuality =
      cardRecords.length > 0
        ? cardRecords.reduce((sum, r) => sum + r.quality, 0) / cardRecords.length
        : null;

    return {
      card_id: card.id,
      front_preview: card.front.substring(0, 50),
      current_ef: progress?.easiness_factor ?? 2.5,
      interval_days: progress?.interval_days ?? 1,
      repetitions: progress?.repetitions ?? 0,
      avg_quality: avgQuality,
      review_count: cardRecords.length,
    };
  });

  const prompt = `あなたはスペースドリピティション（間隔反復）学習の専門家です。
以下の学習データを分析して、各カードのEasiness Factor（EF）の最適化を提案してください。

学習データ:
${JSON.stringify(studyData, null, 2)}

EFの説明:
- EF範囲: 1.3（難しい）〜 4.0（簡単）
- デフォルト: 2.5
- 平均品質が高い場合: EFを上げる（間隔を広げる）
- 平均品質が低い場合: EFを下げる（間隔を短くする）

以下のJSON形式で返してください:
{
  "suggestions": [
    {
      "card_id": "カードID",
      "current_ef": 現在のEF,
      "suggested_ef": 提案EF,
      "reason": "変更理由（日本語、1行）"
    }
  ],
  "summary": "全体的な学習パターンの分析（日本語、2-3文）"
}

重要:
- EFの変化は±0.3以内に収めてください
- 明確な改善が見込めるカードのみ提案してください
- summaryは励ます内容にしてください`;

  const responseText = await callClaude([{ role: 'user', content: prompt }], 1024);

  const jsonMatch = responseText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Failed to parse AI response');
  }

  return JSON.parse(jsonMatch[0]);
}

/**
 * Generate varied versions of card fronts to prevent rote memorization
 * Sends all cards in one API call for efficiency
 */
export async function generateCardVariations(
  cards: Array<{ id: string; front: string }>,
  deckTitle: string
): Promise<Record<string, string>> {
  const cardList = cards
    .map((c, i) => `${i + 1}. [ID:${c.id}] ${c.front}`)
    .join('\n');

  const prompt = `あなたは教育の専門家です。以下のフラッシュカードの問題文を、意味・難易度は同じままで表現だけを少し変えてください。丸暗記を防ぎ、概念の本質的な理解を促すためのバリエーションです。

デッキ名: ${deckTitle}

問題リスト:
${cardList}

以下のJSON形式のみで返してください（説明文は不要）:
{
  "カードID": "バリエーション問題文",
  "カードID": "バリエーション問題文"
}

ルール:
- 意味・難易度は元の問題と全く同じにすること
- 言い回し・語順・表現方法だけを変える
- 元の問題文をそのままコピーしない
- 計算問題の場合は数値を変え、答えが正しく導けることを自分で検算してから出力すること
- 言語は元の言語のまま`;

  const responseText = await callClaude([{ role: 'user', content: prompt }], 2048);

  const jsonMatch = responseText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Failed to parse card variations response');
  }

  return JSON.parse(jsonMatch[0]) as Record<string, string>;
}

/**
 * Get study advice based on performance
 */
export async function getStudyAdvice(
  correctRate: number,
  totalCards: number,
  studyDuration: number
): Promise<string> {
  const prompt = `学習セッションが終了しました。以下の結果について、短い励ましのメッセージと学習アドバイスを日本語で2-3文で教えてください。

結果:
- 正解率: ${Math.round(correctRate * 100)}%
- 学習カード数: ${totalCards}枚
- 学習時間: ${Math.round(studyDuration / 60)}分

メッセージは以下の形式で:
- 1文目: 結果への反応（良かったら褒める、悪くても励ます）
- 2-3文目: 具体的なアドバイスまたは次のステップ

絵文字を1-2個使って親しみやすくしてください。`;

  return await callClaude([{ role: 'user', content: prompt }], 256);
}
