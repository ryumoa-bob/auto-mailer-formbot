# AutoMailer FormBot

企業サイトの問い合わせフォームへの自動送信とメール一括送信ツール

## 機能

### 📧 メール送信
- テンプレートを使ったメール送信
- CSV連携による一括送信
- SMTP設定

### 🌐 フォーム自動送信
- 任意のURLのフォームを自動解析
- フィールドの自動認識
- CSV連携による複数企業への一括送信
- 人間的な動作（ランダム遅延）

### 📊 管理機能
- テンプレート管理
- 送信ログ
- 設定画面

## 技術スタック

### Frontend
- React 18
- Vite 5
- TailwindCSS 3
- React Router 6
- Axios

### Backend
- Node.js
- Express
- SQLite (better-sqlite3)
- Puppeteer (フォーム自動化)
- Nodemailer (メール送信)

## クイックスタート

### 1. リポジトリをクローン
```bash
cd auto-mailer-formbot
```

### 2. 依存関係をインストール
```bash
npm install
cd frontend && npm install
cd ../backend && npm install
cd ..
```

### 3. 環境変数を設定
```bash
cp backend/.env.example backend/.env
# backend/.env を編集
```

### 4. 開発サーバーを起動
```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

### Docker で実行
```bash
npm run docker:up
```

## プロジェクト構造

```
auto-mailer-formbot/
├── frontend/              # React アプリケーション
│   ├── src/
│   │   ├── components/    # 共通コンポーネント
│   │   ├── pages/        # ページコンポーネント
│   │   ├── services/     # API サービス
│   │   └── utils/        # ユーティリティ
│   └── package.json
├── backend/               # Express API
│   ├── src/
│   │   ├── routes/       # API ルート
│   │   ├── services/     # ビジネスロジック
│   │   └── utils/        # ユーティリティ
│   └── package.json
├── database/              # SQLite データベース
├── docs/                  # ドキュメント
└── docker-compose.yml
```

## API エンドポイント

### メール
- `POST /api/email/send` - 単体送信
- `POST /api/email/send-bulk` - 一括送信

### フォーム
- `GET /api/form/fields?url=...` - フォームフィールド取得
- `POST /api/form/submit` - フォーム送信
- `POST /api/form/submit-bulk` - フォーム一括送信

### テンプレート
- `GET /api/templates` - テンプレート一覧
- `POST /api/templates` - テンプレート作成
- `PUT /api/templates/:id` - テンプレート更新
- `DELETE /api/templates/:id` - テンプレート削除

### ログ
- `GET /api/logs` - ログ一覧
- `GET /api/logs/export` - ログエクスポート
- `DELETE /api/logs` - ログ削除

### 設定
- `GET /api/settings` - 設定取得
- `PUT /api/settings` - 設定更新

## ライセンス

MIT
