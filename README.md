# Live2D Widget feat. MyGO!!!!!

在任意网页里挂一只 MyGO!!!!! 的看板娘。资源全部自托管，不依赖第三方 CDN。

- 线上资源站：<https://2dm.anzhu0.cn/>
- 示例页（模型在左下角）：<https://2dm.anzhu0.cn/>

> 仓库内所有 Live2D 模型、贴图、立绘版权归 Craft Egg / Bushiroad 所有，来自《梦想协奏曲！少女乐团派对！》游戏数据包。**仅供学习交流，请勿用于商业用途，如有侵权请联系删除。**

## 快速接入

在 `<head>` 或 `<body>` 里加一行：

```html
<script src="https://2dm.anzhu0.cn/autoload.js"></script>
```

跨域头已由站点的 `edgeone.json` 全量下发，任何域名都可以直接引。

### URL 参数

```html
<script src="https://2dm.anzhu0.cn/autoload.js?width_limit=0&position=right&preload=ALL"></script>
```

| 参数 | 说明 | 默认 |
|---|---|---|
| `width_limit` | 视口宽度大于该值才显示模型，避免挡手机端阅读 | `768` |
| `position` | `left` / `right`，模型贴哪一边 | `left` |
| `preload` | `ALL` 预加载全部动作表情 / `IDLE` 只预载待机 / `NONE` 按需加载 | `IDLE` |

## 相对上游改了什么

本仓库 fork 自 [anzhuo114514/live2d-widget-mygo](https://github.com/anzhuo114514/live2d-widget-mygo)，代码源自 [stevenjoezhang/live2d-widget](https://github.com/stevenjoezhang/live2d-widget)，改用 PixiJS + [pixi-live2d-display](https://github.com/guansss/pixi-live2d-display) 渲染 Cubism 2 模型。

当前分支相对上游的改动：

- **跨域**：新增 `edgeone.json`，对 `/*` 下发 `Access-Control-Allow-Origin: *`、`Cross-Origin-Resource-Policy: cross-origin`；`Live2DModel.from` 补 `crossOrigin: "anonymous"`。缺这一步时 `index.json` 能拿到、`.moc` 和贴图却被 CORS 拦住，模型渲染不出来。
- **`position=right` 修复**：上游通过遍历 `document.styleSheets` 改 `cssRules` 来翻转布局，跨域引入时样式表读 `cssRules` 直接抛 `SecurityError`，参数静默失效。改成给 `<html>` 挂 `waifu-right` class，规则写在 `waifu.css` 里。
- **文章标题检测**：见下节。
- **模型选择面板**：从 200px 白色三列网格改成 168px 两列暗色半透明面板，位置从模型正上方挪到右侧，不再盖住角色。
- **模型 74 → 82**，补了 307 / 313 / 325 三个卡池的 8 套造型。
- **台词动作匹配修正 26 处**：21 处引用了该角色根本没有的动作（`model.motion()` 会静默失败，角色卡住不动），5 处动作与台词情绪相反。
- **移除 `sigh01` 之类跨角色误用**，各角色动作库并不一致，`rana` 没有 `smile03`，`soyo` 整组没有 `sigh`，`taki` 没有 `thinking02`。

## 文章标题检测

打开文章页后，鼠标第一次划过**标题**或**正文**时，角色会念出这篇文章的标题；同一篇只念一次。

兼容的是常见的静态博客结构，选择器按顺序取第一个命中的：

| 用途 | 选择器 |
|---|---|
| 标题 | `h1.entry-title`、`.post-title`、`#post-title`、`.post-content h1` |
| 正文 | `#post-content`、`.post-content`、`.entry-content` |

实测环境是 **Typecho 1.2.0 + handsome**（`h1.entry-title` / `#post-content`）。Hexo 主题大多用 `.post-title`，也在覆盖范围内。

**PJAX 兼容**：查标题是每次悬停时实时读 DOM，不缓存节点；去重用的 `lastPostTitle` 会在 `location.pathname` 变化时重置，同时监听 `pjax:complete`、`pjax:end`、`pjax:success`、`turbolinks:load`、`swup:content:replace` 作为兜底。所以站内跳转不刷新页面也能正常触发。

台词模板在 `src/tips.js` 的 `postTitle` 键下，五个角色各两句，`{title}` 会被替换成标题文本：

```js
"postTitle": [
  [{ "text": "《{title}》……我也写进笔记本里了。", "motion": "thinking01" }, ...]
]
```

想换主题或加选择器，改 `src/index.js` 里的 `postTitleSelectors` / `postBodySelectors` 即可。

## 部署

构建产物是纯静态文件，EdgeOne Makers 直接托管。

```bash
rm -rf dist && npm run build   # 输出到 dist/
```

`edgeone.json` 放在项目根目录，关键部分：

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "./dist",
  "headers": [
    {
      "source": "/*",
      "headers": [
        { "key": "Access-Control-Allow-Origin", "value": "*" },
        { "key": "Cross-Origin-Resource-Policy", "value": "cross-origin" },
        { "key": "Access-Control-Max-Age", "value": "86400" }
      ]
    }
  ]
}
```

几个容易踩的点：

- 不要把 `Access-Control-Allow-Origin: *` 和 `Access-Control-Allow-Credentials: true` 配在一起，浏览器会判定为非法组合直接拒绝。
- `Cross-Origin-Resource-Policy` 不能省。图片能加载但 WebGL 拿不到干净的纹理，表现是模型透明或黑块。
- 免费版配额：单文件 25 MB、单项目 20000 文件、总存储 5 GB。当前产物约 107 MB / 1453 文件，在限内。

## 模型

当前 82 套，五个角色。表格里每一行是一批卡池或一套服装，空格表示该角色没有这套。

<table style="text-align: center;">
  <colgroup>
    <col style="width: auto;">
    <col style="width: 20%;">
    <col style="width: 20%;">
    <col style="width: 20%;">
    <col style="width: 20%;">
    <col style="width: 20%;">
  </colgroup>
  <thead>
    <tr>
      <th></th>
      <th><img src="./public/assets/chara_icon_36.png" alt="tomori"><br><span lang="ja">高松 燈</span></th>
      <th><img src="./public/assets/chara_icon_37.png" alt="anon"><br><span lang="ja">千早 愛音</span></th>
      <th><img src="./public/assets/chara_icon_38.png" alt="rana"><br><span lang="ja">要 楽奈</span></th>
      <th><img src="./public/assets/chara_icon_39.png" alt="soyo"><br><span lang="ja">長崎 そよ</span></th>
      <th><img src="./public/assets/chara_icon_40.png" alt="taki"><br><span lang="ja">椎名 立希</span></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>casual-2023</td>
      <td>春季休闲</td>
      <td>春季休闲</td>
      <td>春季休闲</td>
      <td>春季休闲</td>
      <td>春季休闲</td>
    </tr>
    <tr>
      <td>school_winter-2023</td>
      <td>冬季校服</td>
      <td>冬季校服</td>
      <td>冬季校服</td>
      <td>冬季校服</td>
      <td>冬季校服</td>
    </tr>
    <tr>
      <td>school_summer-2023</td>
      <td>夏季校服</td>
      <td>夏季校服</td>
      <td>夏季校服</td>
      <td>夏季校服</td>
      <td>夏季校服</td>
    </tr>
    <tr>
      <td><img src="./public/assets/banner_gacha1206.png" alt="banner_gacha1206"><br>live_default</td>
      <td><img src="./public/assets/036_live_default.png" alt="036_live_default"><br><span lang="ja">一生を、はじめよう</span></td>
      <td><img src="./public/assets/037_live_default.png" alt="037_live_default"><br><span lang="ja">一生を、はじめよう</span></td>
      <td><img src="./public/assets/038_live_default.png" alt="038_live_default"><br><span lang="ja">一生を、はじめよう</span></td>
      <td><img src="./public/assets/039_live_default.png" alt="039_live_default"><br><span lang="ja">一生を、はじめよう</span></td>
      <td><img src="./public/assets/040_live_default.png" alt="040_live_default"><br><span lang="ja">一生を、はじめよう</span></td>
    </tr>
    <tr>
      <td><img src="./public/assets/banner_gacha1206.png" alt="banner_gacha1206"><br>live_sr_01</td>
      <td><img src="./public/assets/036_live_sr_01.png" alt="036_live_sr_01"><br><span lang="ja">不思議な小動物</span></td>
      <td><img src="./public/assets/037_live_sr_01.png" alt="037_live_sr_01"><br><span lang="ja">仲良くする相手は…</span></td>
      <td><img src="./public/assets/038_live_sr_01.png" alt="038_live_sr_01"><br><span lang="ja">爪弾く猫</span></td>
      <td><img src="./public/assets/039_live_sr_01.png" alt="039_live_sr_01"><br><span lang="ja">調停者は心静かに</span></td>
      <td><img src="./public/assets/040_live_sr_01.png" alt="040_live_sr_01"><br><span lang="ja">守るのは、過去</span></td>
    </tr>
    <tr>
      <td><img src="./public/assets/banner_event235.png" alt="banner_event235"><br>live_event_235</td>
      <td><img src="./public/assets/036_live_event_235_ur.png" alt="036_live_event_235_ur"><br><span lang="ja">心の叫び</span></td>
      <td><img src="./public/assets/037_live_event_235_ur.png" alt="037_live_event_235_ur"><br><span lang="ja">迷いながら</span></td>
      <td><img src="./public/assets/038_live_event_235_sr.png" alt="038_live_event_235_sr"><br><span lang="ja">気の向くままに</span></td>
      <td><img src="./public/assets/039_live_event_235_ur.png" alt="039_live_event_235_ur"><br><span lang="ja">終わらせてあげる</span></td>
      <td><img src="./public/assets/040_live_event_235_sr.png" alt="040_live_event_235_sr"><br><span lang="ja">理想に届かない</span></td>
    </tr>
    <tr>
      <td><img src="./public/assets/banner_event240.png" alt="banner_event240"><br>live_event_240</td>
      <td><img src="./public/assets/036_live_event_240_ssr.png" alt="036_live_event_240_ssr"><br><span lang="ja">立希ちゃんのとなりで</span></td>
      <td><img src="./public/assets/037_live_event_240_sr.png" alt="037_live_event_240_sr"><br><span lang="ja">リーダー推薦</span></td>
      <td><img src="./public/assets/038_live_event_240_ur.png" alt="038_live_event_240_ur"><br><span lang="ja">コインパーキングの猫</span></td>
      <td><img src="./public/assets/039_live_event_240_r.png" alt="039_live_event_240_r"><br><span lang="ja">肩の力を抜いて</span></td>
      <td><img src="./public/assets/040_live_event_240_ur.png" alt="040_live_event_240_ur"><br><span lang="ja">私と、取引しよう</span></td>
    </tr>
    <tr>
      <td><img src="./public/assets/banner_event250.png" alt="banner_event250"><br>live_event_250</td>
      <td><img src="./public/assets/036_live_event_250_ur.png" alt="036_live_event_250_ur"><br><span lang="ja">運命の一枚</span></td>
      <td><img src="./public/assets/037_live_event_250_r.png" alt="037_live_event_250_r"><br><span lang="ja">シックな花と</span></td>
      <td><img src="./public/assets/038_live_event_250_sr.png" alt="038_live_event_250_sr"><br><span lang="ja">ひま。</span></td>
      <td><img src="./public/assets/039_live_event_250_ur.png" alt="039_live_event_250_ur"><br><span lang="ja">雨はずっと</span></td>
      <td><img src="./public/assets/040_live_event_250_ssr.png" alt="040_live_event_250_ssr"><br><span lang="ja">買い出しよりも</span></td>
    </tr>
    <tr>
      <td><img src="./public/assets/banner_event253.png" alt="banner_event253"><br>live_event_253</td>
      <td></td>
      <td><img src="./public/assets/037_live_event_253_ur.png" alt="037_live_event_253_ur"><br><span lang="ja">お花見の記念に！</span></td>
      <td></td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td><img src="./public/assets/banner_event277.png" alt="banner_event277"><br>live_event_277</td>
      <td></td>
      <td><img src="./public/assets/037_live_event_277_sr.png" alt="037_live_event_277_sr"><br><span lang="ja">注文、いつもの</span></td>
      <td></td>
      <td></td>
      <td><img src="./public/assets/040_live_event_277_ur.png" alt="040_live_event_277_ur"><br><span lang="ja">お待たせいたしました</span></td>
    </tr>
    <tr>
      <td><img src="./public/assets/banner_event286.png" alt="banner_event286"><br>live_event_286</td>
      <td><img src="./public/assets/036_live_event_286_ur.png" alt="036_live_event_286_ur"><br><span lang="ja">路地裏を抜けて</span></td>
      <td><img src="./public/assets/037_live_event_286_sr.png" alt="037_live_event_286_sr"><br><span lang="ja">探しに行っちゃう？</span></td>
      <td><img src="./public/assets/038_live_event_286_ur.png" alt="038_live_event_286_ur"><br><span lang="ja">あの日の縁側</span></td>
      <td><img src="./public/assets/039_live_event_286_ssr.png" alt="039_live_event_286_ssr"><br><span lang="ja">こちらはこちらで</span></td>
      <td><img src="./public/assets/040_live_event_286_r.png" alt="040_live_event_286_r"><br><span lang="ja">凛と立つ</span></td>
    </tr>
    <tr>
      <td>live_event_287</td>
      <td></td>
      <td></td>
      <td><img src="./public/assets/038_live_default.png" alt="038_live_event_287_ssr"><br>2024 年 2 月</td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td><img src="./public/assets/banner_event289.png" alt="banner_event289"><br>live_event_289</td>
      <td><img src="./public/assets/036_live_event_289_ur.png" alt="036_live_event_289_ur"><br><span lang="ja">歓星の共鳴</span></td>
      <td></td>
      <td></td>
      <td><img src="./public/assets/039_live_event_289_ur.png" alt="039_live_event_289_ur"><br><span lang="ja">幕開け前のひととき</span></td>
      <td></td>
    </tr>
    <tr>
      <td><img src="./public/assets/banner_event297.png" alt="banner_event297"><br>live_event_297</td>
      <td><img src="./public/assets/036_live_event_297_ur.png" alt="036_live_event_297_ur"><br><span lang="ja">ああ、ひとしずくを</span></td>
      <td><img src="./public/assets/037_live_event_297_sr.png" alt="037_live_event_297_sr"><br><span lang="ja">繋ぐアンカー</span></td>
      <td><img src="./public/assets/038_live_event_297_sr.png" alt="038_live_event_297_sr"><br><span lang="ja">猫は今日とて</span></td>
      <td><img src="./public/assets/039_live_event_297_ur.png" alt="039_live_event_297_ur"><br><span lang="ja">ただ眩しくて</span></td>
      <td><img src="./public/assets/040_live_event_297_ur.png" alt="040_live_event_297_ur"><br><span lang="ja">まさかの関係</span></td>
    </tr>
    <tr>
      <td>live_event_307</td>
      <td><img src="./public/assets/036_live_event_307_ssr.png" alt="036_live_event_307_ssr"><br><span lang="ja">心を歌う少女</span></td>
      <td><img src="./public/assets/037_live_event_307_ur.png" alt="037_live_event_307_ur"><br><span lang="ja">バンドの中心人物</span></td>
      <td><img src="./public/assets/038_live_event_307_ur.png" alt="038_live_event_307_ur"><br><span lang="ja">ライク・ア・キャット</span></td>
      <td><img src="./public/assets/039_live_event_307_sr.png" alt="039_live_event_307_sr"><br><span lang="ja">みんなの『お母さん』</span></td>
      <td><img src="./public/assets/040_live_event_307_sr.png" alt="040_live_event_307_sr"><br><span lang="ja">リズム・リ・スタート</span></td>
    </tr>
    <tr>
      <td>live_event_313</td>
      <td></td>
      <td><img src="./public/assets/037_live_event_313_ur.png" alt="037_live_event_313_ur"><br></td>
      <td></td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td>live_event_325</td>
      <td></td>
      <td></td>
      <td></td>
      <td></td>
      <td><img src="./public/assets/040_live_event_325_sr.png" alt="040_live_event_325_sr"><br></td>
    </tr>
    <tr>
      <td><img src="./public/assets/banner_gacha1330.png" alt="banner_gacha1330"><img src="./public/assets/banner_gacha1379.png" alt="banner_gacha1379"><img src="./public/assets/banner_gacha1391.png" alt="banner_gacha1391"><img src="./public/assets/banner_gacha1445.png" alt="banner_gacha1445"><img src="./public/assets/banner_gacha1517.png" alt="banner_gacha1517"><br>birthday_2024</td>
      <td><img src="./public/assets/036_birthday_2024_ssr.png" alt="036_birthday_2024_ssr"><br><span lang="ja">Hopeful birthday！</span></td>
      <td><img src="./public/assets/037_birthday_2024_ssr.png" alt="037_birthday_2024_ssr"><br><span lang="ja">Hopeful birthday！</span></td>
      <td><img src="./public/assets/038_birthday_2024_ssr.png" alt="038_birthday_2024_ssr"><br><span lang="ja">Hopeful birthday！</span></td>
      <td><img src="./public/assets/039_birthday_2024_ssr.png" alt="039_birthday_2024_ssr"><br><span lang="ja">Hopeful birthday！</span></td>
      <td><img src="./public/assets/040_birthday_2024_ssr.png" alt="040_birthday_2024_ssr"><br><span lang="ja">Hopeful birthday！</span></td>
    </tr>
    <tr>
      <td><img src="./public/assets/banner_gacha1447.png" alt="banner_gacha1447"><img src="./public/assets/banner_gacha1469.png" alt="banner_gacha1469"><img src="./public/assets/banner_gacha1503.png" alt="banner_gacha1503"><img src="./public/assets/banner_gacha1520.png" alt="banner_gacha1520"><br>dream_festival_3</td>
      <td><img src="./public/assets/036_dream_festival_3_ur.png" alt="036_dream_festival_3_ur"><br><span lang="ja">迷い星、ひとつ</span></td>
      <td><img src="./public/assets/037_dream_festival_3_ur.png" alt="037_dream_festival_3_ur"><br><span lang="ja">目覚めのあくびタイム</span></td>
      <td><img src="./public/assets/038_dream_festival_3_ur.png" alt="038_dream_festival_3_ur"><br><span lang="ja">帰り道、雪舞う中で</span></td>
      <td><img src="./public/assets/039_dream_festival_3_ur.png" alt="039_dream_festival_3_ur"><br><span lang="ja">この繋がりの名前は</span></td>
      <td><img src="./public/assets/040_dream_festival_3_ur.png" alt="040_dream_festival_3_ur"><br><span lang="ja">カウンター越しの君</span></td>
    </tr>
    <tr>
      <td><img src="./public/assets/banner_gacha1567.png" alt="banner_gacha1567"><br>collabo_a</td>
      <td><img src="./public/assets/036_collabo_a_ur.png" alt="036_collabo_a_ur"><br><span lang="ja">見上げた視線の先は</span></td>
      <td><img src="./public/assets/037_collabo_a_ur.png" alt="037_collabo_a_ur"><br><span lang="ja">その先にある輝き</span></td>
      <td><img src="./public/assets/038_collabo_a_ur.png" alt="038_collabo_a_ur"><br><span lang="ja">今、この先</span></td>
      <td><img src="./public/assets/039_collabo_a_ur.png" alt="039_collabo_a_ur"><br><span lang="ja">時の流れの先に</span></td>
      <td><img src="./public/assets/040_collabo_a_ur.png" alt="040_collabo_a_ur"><br><span lang="ja">進む先にある答え</span></td>
    </tr>
    <tr>
      <td><img src="./public/assets/banner_gacha1261.png" alt="banner_gacha1261"><br>collabo_d_3</td>
      <td><img src="./public/assets/036_collabo_d_3_ur.png" alt="036_collabo_d_3_ur"><br><span lang="ja">のんびりダイアログ</span></td>
      <td></td>
      <td></td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td>其他常服</td>
      <td>和服</td>
      <td></td>
      <td></td>
      <td></td>
      <td>RiNG制服、羽泽咖啡店制服</td>
    </tr>
  </tbody>
</table>

`live_event_287` 这套服装只有模型资源进了数据包，官方还没实装，没有卡面和 Q 版形象，表里先拿乐奈默认造型的图占位。

## 目录结构

```
public/
  autoload.js            入口，被 <script> 引入后按需加载其余资源
  waifu.css              样式，含左右两侧布局规则
  live2d.min.js          Cubism 2 运行时
  assets/                180x180 的 Q 版缩略图，给模型面板用
  model/
    {角色}/{资产名}/
      index.json         模型描述：moc、physics、贴图、动作、表情
      *.moc / *.physics.json / texture_0*.png
    {角色}/{角色}_general/
      动作 .mtn、表情 .exp.json、通用底图
src/
  autoload.js            读取 URL 参数、加载资源
  index.js               面板、事件、文章标题检测
  model.js               PIXI 应用与 Live2DModel 装载
  tips.js                全部台词与动作绑定
  modelList.js           模型清单，顺序即面板顺序
```

`{角色}_general` 目录只有动作和表情，没有 `.moc`，所以它本身不是一个可用模型，只是各套服装共用的动作库。

## 加模型

`scripts/fetch-models.mjs` 可以直接从 Bestdori 拉一套新模型：读 `buildData.asset` 拿到真实文件名，下 moc、physics、贴图，照同角色的 `index.json` 生成描述文件，再顺手补上 180x180 的 Q 版缩略图。

```bash
node scripts/fetch-models.mjs 036_live_event_307_ssr 037_live_event_313_ur
```

拉完把资产名加进 `src/modelList.js` 对应角色的数组里，`npm run build` 即可。脚本靠资产名前三位判断角色，目前只映射了 036–040（MyGO 五人），要加别的乐队改 `CHARS`。

Bestdori 的路径规律：

- 模型：`assets/{server}/live2d/chara/{资产名}_rip/buildData.asset`
- 缩略图：`assets/{server}/thumb/costume/group{N}_rip/{资产名}.png`，`group` 编号要挨个试，不同批次不一样

## TODO

- [x] 添加更多模型
- [x] 添加更多文本
- [x] 添加动作和表情
- [x] 修正文本和动作、表情的匹配
- [x] 添加模型选择界面
- [ ] 补 307 之后新卡池的模型
- [ ] 把面板的 Q 版缩略图换成按角色分组的懒加载

## 来源与致谢

- 搭建方式参考 [nova1751/live2d-api](https://github.com/nova1751/live2d-api)，其上游是 [fghrsh/live2d_api](https://github.com/fghrsh/live2d_api)
- 代码源自 [stevenjoezhang/live2d-widget](https://github.com/stevenjoezhang/live2d-widget)
- 渲染用 [PixiJS](https://github.com/pixijs/pixijs) + [pixi-live2d-display](https://github.com/guansss/pixi-live2d-display)
- 模型与卡面数据来自 [Bestdori](https://bestdori.com/)
- 台词大多出自动画与游戏对话

原项目移除了 [stevenjoezhang/live2d-widget](https://github.com/stevenjoezhang/live2d-widget) 里那套通用提示文本，每个角色单独写了一套台词。早期台词到动作的绑定是拿 DeepSeek 批量生成的，会有不灵活或 OOC 的地方，遇到错配直接改 `src/tips.js`。
