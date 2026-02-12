# セットアップガイド

## 必要環境

- Node.js 18+
- npm または yarn
- Docker (オプション)

## インストール手順

### 1. 依存関係のインストール

```bash
# ルート
npm install

# Frontend
cd frontend
npm install

# Backend
cd ../backend
npm install
```

### 2. データベースの初期化

SQLiteを使用するため、追加のデータベースセットアップは不要です。
`database/` ディレクトリが自動的に作成されます。

### 3. SMTP設定 (メール送信する場合)

`backend/.env` ファイルを作成し、以下を設定：

```env
# SMTP設定 (例: Gmail)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
FROM_EMAIL=your-email@gmail.com
FROM_NAME=あなたの名前

# ポート設定
PORT=3001
```

### 4. 開発サーバーの起動

```bash
# ルートディレクトリから
npm run dev
```

### 5. ブラウザで確認

http://localhost:5173

## Dockerでの実行

```bash
# ビルドと起動
npm run docker:up

# 停止
npm run docker:down
```

## トラブルシューティング

### Puppeteerが起動しない

```bash
# Linuxの場合、依存関係をインストール
npx puppeteer browsers install chrome
```

### CSVアップロードが失敗

- ファイルサイズ制限: 10MB
- 対応形式: .csv のみ

### フォーム送信が失敗

- URLが正しいか確認
- フォームがiframe内で読み込まれていないか確認
- ブラウザの開発者ツールでエラーを確認
