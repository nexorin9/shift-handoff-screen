# 护士站交班大屏自动刷新看板

护士站交班大屏自动刷新看板 — 对接HIS医嘱、检查预约、计费欠费数据，在护士站大屏实时显示本班次待办清单，TTS语音播报关键事项，CLI查询历史记录。支持手动刷新、静音模式、历史查询。

## 功能特性

- **实时数据聚合**：对接HIS医嘱、检查预约、计费欠费三套数据源
- **TTS语音播报**：关键高优先级事项自动语音提醒
- **三栏看板展示**：医嘱/检查/欠费分类清晰
- **自动刷新**：默认每分钟自动刷新数据
- **静音模式**：会议/查房时可静音
- **历史查询**：CLI查询历史班次记录
- **模拟数据**：内置3个患者、5条医嘱、3条预约、2条欠费样例数据

## 技术栈

- **语言**：TypeScript
- **运行时**：Node.js
- **数据库**：SQLite (better-sqlite3)
- **CLI框架**：Commander.js
- **服务器**：原生 http 模块

## 目录结构

```
shift-handoff-screen/
├── src/
│   ├── adapters/      # 数据适配器（HIS医嘱、检查预约、计费）
│   ├── db/            # SQLite缓存层
│   ├── display/      # TTS播控模块
│   ├── engine/       # 数据聚合引擎
│   ├── utils/        # 工具函数
│   ├── cli.ts        # CLI入口
│   ├── server.ts     # HTTP服务器
│   ├── main.ts       # 主入口
│   └── types.ts      # 类型定义
├── web/
│   ├── index.html    # 大屏HTML
│   ├── style.css     # 样式
│   └── app.js        # 前端逻辑
├── data/
│   ├── sample_orders.json      # 模拟医嘱数据
│   ├── sample_appointments.json # 模拟预约数据
│   ├── sample_billing.json     # 模拟计费数据
│   └── config.json            # 示例配置
├── package.json
├── tsconfig.json
└── README.md
```

## 安装

```bash
npm install
npm run build
```

## 使用

### 启动大屏服务

```bash
node dist/cli.js start --port 3000 --shift day --dept 内科 --mock --tts
```

### 查询历史记录

```bash
node dist/cli.js query --shift day --dept 内科 --format table
node dist/cli.js query --format json
```

### 测试TTS

```bash
node dist/cli.js tts-test
```

### 导入数据

```bash
node dist/cli.js import --file data/sample_orders.json --type orders
```

### 查看帮助

```bash
node dist/cli.js --help
node dist/cli.js start --help
```

## API 接口

- `GET /` — 大屏首页
- `GET /api/handoff-items` — 获取交班待办列表
- `GET /api/shift-history` — 获取历史班次
- `POST /api/mark-read` — 标记项目已读
- `GET /api/stats` — 获取统计信息
- `GET /api/tts-status` — 获取TTS状态
- `POST /api/tts-toggle` — 切换TTS状态

## 数据模拟

模拟数据覆盖3个患者、5条医嘱、3条检查预约、2条欠费记录。启动时使用 `--mock` 参数加载模拟数据，无需连接真实HIS/预约/计费系统。

## 依赖关系

```
cli.ts
  ├── commander (CLI框架)
  ├── config.ts (配置管理)
  ├── server.ts (HTTP服务)
  │   └── aggregator.ts (数据聚合)
  │       ├── adapters/orders.ts (HIS医嘱)
  │       ├── adapters/appointments.ts (检查预约)
  │       └── adapters/billing.ts (计费欠费)
  ├── display/tts.ts (TTS播控)
  └── db/cache.ts (SQLite缓存)
```

---

## 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！
Wechat:gdgdmp
![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |