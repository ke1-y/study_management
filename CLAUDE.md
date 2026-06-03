# StudyAI - プロジェクト情報

## 概要
AI搭載の暗記学習PWAアプリ。React + Supabase + Claude API。

## 開発コマンド
```bash
npm run dev      # 開発サーバー起動 (port 5173)
npm run build    # 本番ビルド
npm run preview  # ビルド結果のプレビュー
```

## デモモード
Supabase未設定でもUIを確認できる：
```
http://localhost:5173/demo
```

## 環境変数（.env）
```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_CLAUDE_API_KEY=
```

## ルーティング
| パス | コンポーネント | 認証 |
|------|--------------|------|
| `/` | Dashboard | ✅ |
| `/auth` | AuthPage | ❌ |
| `/decks` | DeckList | ✅ |
| `/decks/:id` | DeckDetail | ✅ |
| `/study/:id` | StudySession | ✅ |
| `/stats` | StatsPage | ✅ |
| `/demo` | DemoDashboard | ❌ |

## DB操作
- `supabase/schema.sql` をSupabase SQL Editorで実行
- RLS（行レベルセキュリティ）が設定済み
- ユーザー登録時に自動でprofileが作成される

## SM-2アルゴリズム
- `src/lib/spaced-repetition.ts` に実装
- EF（Easiness Factor）: 1.3〜4.0（デフォルト2.5）
- 品質0-2: リセット（1日後）
- 品質3-5: 間隔をEF倍に拡大

## Claude API連携
- `src/lib/claude.ts` に実装
- カード生成: `generateCardsFromText()`
- 学習アドバイス: `getStudyAdvice()`
- 間隔最適化: `optimizeStudyIntervals()`
- モデル: claude-haiku-4-5-20251001（コスト効率優先）
