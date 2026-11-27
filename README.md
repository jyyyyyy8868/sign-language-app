# SignBridge 手语桥 🤟

AI 双向手语翻译与交互式学习 Web App（MVP 第一阶段）。

面向手语初学者、听人及有跨沟通需求的用户，通过 **手语识别（Sign → Text）**、**手语演示（Text → Sign）** 与 **互动学习（Learn）** 降低手语学习门槛。

> Mobile-first 响应式 Web App，支持 PWA（可安装到桌面），为未来转换为移动端 APP 保留扩展空间。

---

## 快速开始

```bash
npm install
npm run dev        # 启动开发服务器 http://localhost:5173
npm run build      # 生产构建
npm run preview    # 预览生产构建
```

> 摄像头功能要求 **HTTPS 或 localhost** 安全上下文。手语识别的 MediaPipe 模型与 WASM 从官方 CDN 加载，首次使用需要网络。

---

## 功能总览

### PT1 — 手语识别（Sign → Text）
- 实时摄像头 + **MediaPipe Hand Landmarker** 手部关键点追踪（支持双手）
- 可开关的手部骨骼可视化（手形分色、指尖高亮）、自拍镜像、前后摄像头切换、上半身取景提示
- 识别状态机：等待动作 / 已检测到手部 / 正在识别 / 识别成功 / 动作不明确 / 未检测到手部
- 连续识别记录：手动编辑、删除、复制，按时间顺序组合成语句
- 置信度展示、文字转语音朗读、结果保存至翻译历史
- ⚠️ **演示模式**：识别基于手形几何规则的近似匹配（非完整手语识别模型），界面明确标注

### PT2 — 手语翻译（Text → Sign）
- 文字输入 + 浏览器语音输入（支持时）+ 常用语句快捷选择
- 分词与词库最长匹配，未收录词汇明确提示 **"暂不支持该手语表达"**
- **3D 数字人**（React Three Fiber）动作序列演示：连续播放、逐个动作、暂停/重播、0.5x–1.25x 变速、当前动作高亮、正/侧/背视角旋转缩放
- 收藏词汇、保存翻译历史
- ⚠️ 动作数据为 **演示占位关键帧**（界面明确标注），并预留 GLB/GLTF 骨骼动画与教学视频接入接口

### PT3 — 交互式学习
- 九大学习分类（基础手语 / 日常问候 / 数字与时间 / 自我介绍 / 情绪表达 / 校园生活 / 餐饮购物 / 日常出行 / 情景对话），共 9 节课程
- 课程详情：难度、学习目标、词汇列表、动作演示
- **动作练习（AI 纠错）**：标准动作与用户摄像头双画面对照，基于手形 / 手位高度 / 双手配合的近似比对，输出针对性反馈（"请将手抬高一些"等）与演示评分
- **学习测试**：观看演示选择含义的选择题测验
- **情景对话训练**：咖啡店点单、第一次见面、学校认识新朋友、询问方向、购物结账——用户用手语回答，系统识别反馈，可随时查看动作提示
- ⚠️ 相似度为演示评分（关键点近似比对），不代表真实手语正确率

### 其他
- 首页：核心双入口、今日任务、继续上次课程、每日手语、进度概览、推荐情景
- 词库：搜索、分类筛选、收藏、最近学习、词汇详情（含资源来源与验证状态）
- 个人中心：学习天数/完成课程/掌握词汇统计、学习与翻译历史、深色模式、中英文界面切换、手语语言设置（CSL 可用，ASL/BSL/BIM 标注"即将支持"）、隐私说明与摄像头权限检测、清除本地数据
- PWA：manifest + Service Worker，可安装使用

---

## 技术栈

| 层 | 技术 |
|---|---|
| 前端 | React 18 + TypeScript + Vite 5 + Tailwind CSS + React Router 6 + Zustand + Lucide React |
| 动作识别 | @mediapipe/tasks-vision（Hand Landmarker，WASM/GPU） |
| 3D 数字人 | Three.js + @react-three/fiber + @react-three/drei（程序化骨骼模型，预留 GLB/GLTF 接入） |
| 存储 | LocalStorage（Zustand persist）：学习进度、收藏、历史、设置；预留 Supabase 后端接口 |
| 语音 | SpeechSynthesis（朗读）、SpeechRecognition（语音输入，浏览器支持时） |

## 项目结构

```
src/
├── main.tsx / App.tsx / index.css   # 入口、路由（HashRouter）、设计规范
├── i18n/                            # 中英文界面文案 + useT Hook
├── types/                           # 全部 TypeScript 数据类型
├── data/                            # 词库 / 课程 / 情景对话数据（独立数据层）
├── store/                           # Zustand 状态：设置、历史、收藏、学习进度
├── services/                        # 独立服务（可替换 AI 模型）
│   ├── camera.ts                    # 摄像头（权限/设备/安全上下文处理）
│   ├── handTracking.ts              # MediaPipe Hand Landmarker 封装
│   ├── gestureRecognition.ts        # 手形检测 + 时序识别引擎（演示）
│   ├── similarity.ts                # PT3.1 动作近似比对（演示）
│   └── speech.ts                    # 朗读 / 语音输入
├── components/
│   ├── BottomNav / PageHeader
│   ├── CameraView.tsx               # 摄像头 + 骨骼可视化（object-cover 精确映射）
│   ├── Avatar3D.tsx                 # 3D 数字人（程序化骨骼 + 关键帧姿态采样）
│   └── SignPlayer.tsx               # 动作序列播放器
└── pages/                           # Home / Translate(PT1,PT2) / Learn(PT3) / Library / Profile
```

## 手语语言系统

界面显示语言与手语语言**分开设置**。第一阶段以 **中国手语（CSL）** 为主要方向，内含 52 个常用词汇的演示数据（每个动作在手形/位置/运动方向/单双手/节奏上互不相同，并附"动作要领"文字说明；同义说法如"拜拜→再见""想→要"通过别名一并匹配）；ASL / BSL / BIM 标注为"即将支持"，不使用其他手语动作替代。每种手语拥有独立的词汇库、动作资源与课程（数据层已按 `language` 字段隔离）。

## 数据诚实性说明（重要）

- 所有尚未接入真实资源的功能均以 **Demo** 明确标注，不伪造识别结果、置信度、翻译结果或学习评分
- 词库 `verificationStatus` 字段区分 `verified` / `demo_placeholder` / `pending`
- 接入真实手语动画、教学视频或训练模型时，只需替换 `data/vocabulary.ts` 中的资源字段与对应服务实现

## 隐私

所有摄像头画面**仅在设备本地处理**，不自动上传或保存用户视频。

## 后续路线

- [ ] 接入真实 CSL 动作资源 / 教学视频（`videoUrl`、`animationUrl` 字段已预留）
- [ ] 基于 TensorFlow.js / ONNX Runtime Web 的手语识别模型接入
- [ ] 连续手语句子识别与完整手语语法转换
- [ ] GLB/GLTF 骨骼模型数字人替换程序化模型
- [ ] Supabase 云端同步
- [ ] ASL / BSL / BIM 词库扩展
