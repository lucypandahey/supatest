# WalletConnect 7702 Console

一个前后端小项目：用户可以连接钱包、查看 BSC 和 Polygon 上常见 ERC-20 资产余额，并尝试发起 EIP-7702 授权升级；后端会记录连接和升级事件，管理员可查看。

## 启动

1. 复制环境变量：

```bash
cp .env.example .env
```

2. 在 `.env` 填入 `VITE_WALLETCONNECT_PROJECT_ID`。可以在 WalletConnect/Reown Dashboard 创建项目 ID。`localhost` 默认允许开发。

3. 安装依赖并启动：

```bash
npm install
npm run dev
```

前端：http://127.0.0.1:5173

后端：http://127.0.0.1:8787

## 管理员

页面右上角的「Admin」会读取 `/api/admin/connections`。默认管理密钥是 `change-me`，请在 `.env` 中同时修改：

```bash
ADMIN_KEY=your-secret
VITE_ADMIN_KEY=your-secret
```

## EIP-7702 说明

EIP-7702 需要钱包和目标链支持专用授权签名/Type-4 交易。这个 Demo 的按钮会优先请求钱包的 7702 授权能力；如果当前钱包还没有暴露对应 RPC 方法，页面会显示不支持，并仍然把尝试记录到后端。
