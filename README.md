# 🧠 StudyAI - スマート暗記アプリ

AI搭載の忘却曲線で効率的に暗記・学習するPWAアプリです。

![StudyAI](https://img.shields.io/badge/React-19-blue) ![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green) ![Claude API](https://img.shields.io/badge/Claude-AI-purple) ![PWA](https://img.shields.io/badge/PWA-対応-orange)

## ✨ 機能

### MVP機能
- 🔐 **ログイン・新規登録** — Supabase Authによる認証
- 📚 **デッキ管理** — フラッシュカードのデッキを作成・編集・削除
- ✏️ **カード作成** — 問題と答えのカードを自由に作成
- 🎴 **学習セッション** — Quizlet風のフラッシュカード学習
- 🔄 **忘却曲線 (SM-2)** — スペースドリピティションで最適な復習間隔を計算
- 🤖 **AI最適化** — Claude APIが学習パターンを分析して間隔を個人最適化
- 📊 **学習記録** — 連続学習日数、週間グラフ、セッション履歴
- ✨ **AI カード生成** — テキストや資料からClaudeが自動でカードを作成

### デザイン
- 🌙 **ダーク/ライトモード** — ワンクリック切替
- 📱 **PWA対応** — スマホでネイティブアプリのように使用可能
- 🎨 **シンプルなUI** — 学習の邪魔にならないミニマルデザイン

---

## 🚀 セットアップ

### 必要なもの
- Node.js 18+
- Supabaseアカウント（[supabase.com](https://supabase.com)）
- Claude APIキー（[console.anthropic.com](https://console.anthropic.com)）

### 1. 依存関係のインストール

```bash
npm install
```

### 2. Supabaseプロジェクトの作成

1. [supabase.com](https://supabase.com) でプロジェクトを作成
2. **SQL Editor** から `supabase/schema.sql` の内容を実行
3. **Authentication > Email** を有効化（デフォルトで有効）

### 3. 環境変数の設定

`.env.example` をコピーして `.env` を作成：

```bash
cp .env.example .env
```

`.env` を編集：

```env
VITE_SUPABASE_URL=https://xxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_CLAUDE_API_KEY=sk-ant-api03-...
```

> **Supabase URL/Key の取得場所：**  
> Supabase Dashboard → Settings → API → Project URL / anon public key

### 4. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで `http://localhost:5173` を開く。

### 5. デモモード（Supabase不要）

セットアップ前にUIを確認したい場合：

```
http://localhost:5173/demo
```

---

## 📦 ビルド（本番用）

```bash
npm run build
```

`dist/` フォルダが生成されます。Vercel、Netlify、Cloudflare Pagesなどにデプロイできます。

---

## 🗄️ データベース設計

```
profiles         → ユーザープロフィール、ストリーク
decks            → デッキ（問題セット）
cards            → フラッシュカード
card_progress    → SM-2アルゴリズムの進捗データ
study_sessions   → 学習セッション記録
study_records    → 個別カード回答記録
```

---

## 🧠 SM-2 スペースドリピティション

カードを学習後、0〜5で評価します：

| 評価 | 意味 | 次回間隔 |
|------|------|----------|
| 0 | 全く分からない | 1日後（リセット）|
| 1 | 難しかった | 1日後（リセット）|
| 2 | うろ覚え | 1日後（リセット）|
| 3 | 思い出せた | 間隔×EF |
| 4 | 簡単だった | 間隔×EF |
| 5 | 完璧！ | 間隔×EF |

**EF（Easiness Factor）** はClaudeが学習履歴を分析して個人最適化します。

---

## 🛠️ 技術スタック

| カテゴリ | 技術 |
|---------|------|
| フロントエンド | React 19 + TypeScript |
| スタイリング | Tailwind CSS v3 |
| 状態管理 | Zustand |
| ルーティング | React Router v6 |
| バックエンド/DB | Supabase (PostgreSQL) |
| 認証 | Supabase Auth |
| AI | Claude API (Haiku) |
| PWA | Service Worker + Web Manifest |
| ビルド | Vite 8 |

---

## 📁 ディレクトリ構成

```
src/
├── components/
│   ├── auth/          # ログイン・登録画面
│   ├── dashboard/     # ダッシュボード
│   ├── decks/         # デッキ一覧・詳細・フォーム
│   ├── cards/         # カード作成・AI生成
│   ├── study/         # 学習セッション・フラッシュカード
│   ├── stats/         # 学習記録ページ
│   ├── layout/        # ヘッダー・ナビゲーション
│   ├── ui/            # 共通UIコンポーネント
│   └── demo/          # デモモード（認証不要）
├── hooks/             # useAuth, useDecks, useStudy
├── lib/               # Supabase, Claude API, SM-2アルゴリズム
├── stores/            # Zustandストア
└── types/             # TypeScript型定義
```

---

## 🔮 今後の機能（フルバージョン）

- [ ] Web Push通知（復習リマインダー）
- [ ] テキスト・PDFからのAIカード生成（インポート）
- [ ] 公開デッキの共有
- [ ] 進捗グラフの詳細分析
- [ ] オフライン対応（Service Worker強化）

---

## 📄 ライセンス

MIT
