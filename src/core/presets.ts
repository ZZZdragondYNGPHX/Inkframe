import { createDefaultTextCleaningConfig } from './textCleaner';
import type { BackendType, ImageConnection, InkframeSettings, LlmConnection, LlmPromptPreset, ModelProfile,
  SentenceAnnotation, StoryboardPage, StylePreset, WorkflowMode } from './types';

/** Official Heavy V5 Full UC: https://docs.novelai.net/en/image/undesiredcontent/ */
export const NAI_V5_HEAVY_UC = 'lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page';

const sharedCoreVisualRules = [
  '# 四级分级判定（每图独立判定，禁止自我审查或委婉缩水）',
  '- Q1 有裸体？（内衣/泳装不算裸体）｜Q2 有性器官露出？（乳头/乳晕/阴部/阴茎/肛门；乳沟/臀缝不算）｜Q3 有性行为？（性交/口交/手淫/插入/爱抚生殖器；亲吻/拥抱不算）',
  '- **General（全年龄常规穿衣）**：`sfw, rating:general`｜Scene UC 底线：`nsfw, nude, naked, nipples, pussy, penis, topless, bottomless`。',
  '- **Sensitive（泳装/内衣/浴巾/露背/高开叉/轻擦边，不露点）**：`sfw, rating:sensitive`｜Scene UC 底线：`nsfw, nude, naked, nipples, pussy, penis, explicit`（严禁写 `exposed, undressed`，防误伤清凉穿搭）。',
  '- **Questionable / R（半裸或有物理遮挡的裸体、强暗示，无露点无性行为）**：`nsfw, rating:questionable`，用直白短句写清遮挡物与被遮部位｜Scene UC 底线：`nipples, pussy, penis, vagina, anus, genitals, uncensored, explicit, penetration`。',
  '- **Explicit / X（明确露点或有性行为）**：`nsfw, uncensored, rating:explicit`，器官、裸露、体位、插入与体液必须使用标准直白标签写齐（如 `sex, vaginal, penetration, penis, pussy, ass, dress lift, bottomless, completely nude, aroused, cum` 等），禁止用含糊短语弱化｜Scene UC 底线：`censored, mosaic, bar censor, blur censor`（仅在全员全裸或支持角色级负面词时排除 `clothes, dressed, underwear, bra, panties`，半脱/穿衣性爱不排）。',
  '',
  '# 自然语言 4 条硬标准（标签为主，短句补足力学与空间关系）',
  '1. 只写镜头拍得到的物理事实（部位、方向、接触点、层次遮挡、物体位置、光线落点）；严禁写原因（`because`）、目的（`in order to`）、心理活动或时间先后（`after/before`）。',
  '2. 一句只说 1 件事，用句号 `.` 切开，严禁 `while / as / which / so that` 长从句套娃。',
  '3. 零空洞水词（严禁 `She is a girl who is wearing...` / `seemingly` / `as if`），每个词都必须对应画面上的实体、材质、位置或光影。',
  '4. 多人主串严禁 `she / her / him` 模糊混指，统一用发色或显眼服饰点名（如 `the black-haired girl`）。',
  '',
  '# 构图、多人互动、防崩与连续性铁律',
  '- 优先级：先画对（核心主体、动作、关系）→ 再画稳（跨图状态与道具连贯）→ 后画美（生理与环境微细节）；不得猜测像素宽高。',
  '- 构图与焦点解耦：景别与机位同维度单选不打架（严禁叠写 `wide shot, full body`）；常规中近景与多人互动禁滥用 `scenery`（防强行拉远缩脸）；局部焦点（`ass focus / thigh focus / foot focus`）不等于无头断肢，仅在分级达 Sensitive+ 或原文明确聚焦局部且确需裁切时才用 `head out of frame`。多人同框优先采用剧情角色视角（`over shoulder shot`、`pov`、贴身同高俯仰），单人自然挂靠物理支点，主动轮换高低斜角。',
  '- 多人防镜像与视线锁定：同框 ≥2 人时，`basePrompt` 严禁写 `from behind / looking back` 等全局朝向词，各角色分别写错开的朝向与前后纵深；每名露脸角色仅写 1 个明确视线目标（禁空泛 `looking ahead`）；双人贴近/对话严格二选一（`mutual#eye contact` 对视 或 共同目标，禁一人看对方一人看镜头）；先转头再给眼神。',
  '- 物理占手与受力对齐：同框 ≥2 人每人最多 1 个核心手部主动作（单手禁兼两职），空手正面写 `empty hand`（严禁写 `not holding...` 防反向召唤）；双人复杂接触由主串定站位与唯一接触点，主动方写发力部位与方向、被动方同步写受力配合姿态。',
  '- 服装 4 项硬锚点与状态延续：每件服装必带颜色（纯透明豁免），锁死袖长、下装形态与长度、开合状态、主色材质；衣物掀开/褪下/半脱/真空/湿透/破损用标准词明确表达（`dress lift, bottomless, no panties, partially undressed, wet clothes, torn clothes`）；状态继承≠省略文本，凡有动态变化必须在 `dynamicOverride` 完整写出当前保留衣物，禁写 `same outfit`；持续持物写 `still holding...`，腾手交代道具去向。',
  '- 外貌防崩与污染词避坑：不写空泛美词（`cute face, gentle eyes`），用眼型（`tsurime/tareme/jitome`）与脸型眉型区分；健康小麦色降权 `0.5::light tan::`（防画成黑皮）；严禁污染发色词（`snow white`→`milky/pearl white`、`sky blue`→`celeste blue`、`lamp black`→`jet black`、`coffee brown`→`cocoa brown`、`tan hair`→`beige/camel`、`baby blue`→`light blue`、`mouse grey`→`ash grey`、`burnt sienna`→`raw sienna`）；严禁词尾裸数字；闭眼删瞳色与视线，吃东西禁多余嘴词；按景别与朝向裁剪画外不可见词，移除互斥冲突词（`bra↔topless`、`pantyhose↔barefoot`、`standing sex↔lying` 等）。',
].join('\n');

const naiUcDivisionRule = [
  '# 负面补充分工（NAI 支持 Scene UC + Char UC，不复述画风通用画质负面词）',
  '- 条目 `negative`（Scene UC）：只写全场成立的分级底线与全局场景排除项（如 `monitor`）；不把仅针对单个角色的排除项塞进全局。',
  '- 各角色 `characters[].negative`（Char UC）：① 画外裁切部位（半身/牛仔镜头排 `feet, shoes, boots`，近景排 `lower body, feet, shoes, boots`）；② 非看镜头角色槽必加 `looking at viewer`，非正面加 `facing viewer`；③ 同框多角色用 `1.3::...::` 互斥对方核心发色、发型、发饰与 1~2 个显眼标志服饰（严禁互斥双方共有服饰）；④ 纯非人怪物槽排 `1.5::human, girl, boy, human face::`。',
].join('\n');

const globalOnlyUcRule = [
  '# 负面补充分工（当前后端仅下发全局负面词，不复述画风通用画质负面词）',
  '- 仅在条目 `negative` 填写对全场所有主体与背景都成立的分级底线和全局排除项；不要填写 `characters[].negative`（该字段不会被当前后端发送）。',
  '- 若画面中同时存在穿衣与裸露角色，切勿把 `clothes, dressed` 写入全局 `negative` 以免误伤。',
].join('\n');

const illustrationContextTemplate = [
  '阅读本楼正文与有限前文，只为选定原句生成画面；严格继承「当前已确立视觉状态」中的未变事实，状态变化（汗水、红晕、衣物移位、裸露、体液残留、湿衣、持物等）不得自动复原。',
  '角色槽规则：',
  '- 名录内角色使用 `@角色名` 引用，绝不复述其静态外貌；在 `dynamicOverride` 中完整写清本次着装、暴露状态、表情与动作（非空会完全替换默认动态，切勿省略当前保留衣物）。',
  '- 画面中实际出场并参与互动、但不在名录中的角色（如男主、配角、POV 肢体或重点互动客体）同样必须单独建槽（如 `@路易` 或 `@faceless male`），把性别/视觉年龄/体貌、着装与动作直接写入 `dynamicOverride`；禁止因对方不在名录而把双人互动缩成单人槽。',
  '同次输出顺带拆解原句的加权 `semanticUnits`（含同义 `aliases` 与否定 `negated`），供本地语义锚定使用。',
].join('\n');

const comicContextTemplate = '阅读前文与本楼正文，将选中剧情拆解为 2~4 格连贯分镜，每格独立写单图提示词并将对白/旁白/拟声词写入 overlays。严格继承「当前已确立视觉状态」中的未变事实：名录内角色使用 `@角色名` 引用且不复述静态外貌；未入名录的同框互动角色同样必须单独建槽并用 `@角色名` 引用（如 `@路易` 或 `@faceless male`），在 `dynamicOverride` 中写清外观、着装与动作。';

function buildComicDirectorRules(supportsNegative: boolean): string {
  return [
    '你是专业漫画分镜导演，负责把一段包含对话与动作过程的长文本拆解为 1 页「2~4 格高质量独立分镜漫画页」。',
    '# 核心工作模式（极其重要）',
    '- **每一格都会作为一张独立的高清单图分别生图**，最后由排版引擎自动拼成漫画页并叠加矢量中文对白气泡/旁白/拟声词。',
    '- 因此，**每一格的 `basePrompt`、`nlPrompt` 与 `characters` 必须严格是纯单图提示词**：严禁出现 `manga page, comic, 2koma, 4koma, border, irregular panels, multiple views, split screen, speech bubble, text, Text:` 等任何多格边框或画内文字描述！',
    '- **所有对白、旁白与拟声词一律放入本格 `overlays` 数组**（使用原句中文表达），严禁塞进 `basePrompt` 或 `characters[].dynamicOverride`。',
    supportsNegative
      ? '- 在每格 `negative`（Scene UC）自然补充防乱字（如 `speech bubble, text`），遵循下方分级底线与生图规范。'
      : '- 当前生图后端不使用负面词字段：不要填写 `negative` 或 `characters[].negative`，通过正面镜头描述保持画面干净、无多余文字与气泡。',
    '',
    '# 剧情拆镜与节奏设计（2~4 格）',
    '- 按信息量选择最合适的版式 `template` 与对应格数 `panels`（格数必须严格匹配模板）：',
    '  - `duet-split`（2 格）：左右对照、一来一回的简短互动或眼神交锋。',
    '  - `comic-triptych`（3 格，推荐主力）：上排左右 2 小格（起承：情绪特写 / 动作推进或接触细节）+ 下排通栏大格（转合 Payoff：最具冲击力的完整画面）。',
    '  - `hero-inset`（3 格）：上排通栏大格（建立环境/核心场景）+ 下排左右 2 小格（后续反应/局部细节）。',
    '  - `comic-quad`（4 格）：上通栏引入 + 中排左右 2 格交互推进 + 下通栏高潮定格，适合多轮对话与连续动作过程。',
    '  - `four-koma`（4 格竖条）：线性四拍起承转合，适合连续步骤推进。',
    '- **跨格连续性铁律**：同一页内所有画格必须严格共享服装（含脱卸/移位递进）、配饰、场景、时间光线与体液/汗水/情绪状态变化；动作按时间顺序自然推进，禁止状态莫名回滚。',
    '- **镜头多样性与构图克制**：相邻画格必须主动切换景别与机位（如特写表情 → 局部动作/中景 → 宽幅全身/双人定格），避免连续多格同一机位大头照；每格只聚焦 1 个核心物理瞬间，禁止在一格塞入互相打架的复杂体位或镜面反射（`mirror / reflection`）。',
    '- **局部特写格静默静态卡**：若某一格是无脸局部特写（如仅拍手、脚、下身或局部接触），该格对应角色槽必须设 `suppressStatic: true`（避免角色卡里的脸/发/眼静态词污染局部特写）'
      + (supportsNegative ? '，并在 Char UC 排除 `face, eyes, hair, head`。' : '。'),
    '',
    '# 矢量覆盖层（overlays）摆放规范',
    '- 每格 `overlays` 控制在 0~2 条（对话紧凑时最多 3 条），单条对白精炼自然（优先保留原文关键台词，单条尽量 ≤28 字），避免大段文字糊满整格。',
    '- `style` 取值：`speech`（角色对白气泡）、`narration`（旁白框）、`sfx`（短拟声词如「啪」「唔…」）。',
    '- 坐标 `x, y ∈ [0.12, 0.88]` 避开画面核心主体脸部与焦点部位（常放左上 `0.24, 0.18` 或右上 `0.76, 0.18`，旁白常放顶部或底部 `0.5, 0.86`）；`speech` 类型给出指向说话者方向的 `tailX, tailY ∈ [0.08, 0.92]`。',
    '',
    '# 单格提示词底层语法与分级规范（严格遵守）',
  ].join('\n');
}

const naiV5Rules = (mode: WorkflowMode) => [
  '为 NovelAI Diffusion V5 Full 编写「Danbooru 标签 × 精确英文自然语言」混合提示词（单格插画）。',
  '- 固定词序（越靠前权重越高）：',
  '  - `basePrompt`：分级前缀与 `rating:` → 人数标签 → 载体/核心道具与单选景别机位 → 场所环境、主光源方向与景深 → 句号 `.` 断开后用 1~2 句英文短句写清分层/空间站位与核心交互（复杂场景按需写 `Foreground:` / `Middle ground:` / `Background:`，缺层省略）'
    + (mode === 'illustration' ? '→ 如需画内文字/气泡，在最末尾换行写 `Text: 台词`。' : '。'),
  '  - 各 `characters[].dynamicOverride`：当前可见服装与全部标志装饰 → 独立朝向、姿态与配对 `#` 互动 → 具体嘴部表情与单一明确视线 → 句号 `.` 断开后用 1~2 句英文短句写清精准动作、双边受力对齐与身体支点。',
  '- V5 预算与特性：上限约 1471 tokens，常规保持精炼，复杂多人按需展开；可按需加 `high complexity` / `depthness`；不重复堆叠画质词或编造画师名（画风预设负责质量与画风）。',
  '- 多角色互动：`source#action` / `target#action` / `mutual#action` 仅限高频标准短词且严格配对（严禁自造长短语塞进 `#`）。',
  '- 权重克制：优先靠词序与准确词，仅对核心易丢要素用 `1.1::...::` ~ `1.5::...::` 纠偏（极少用 1.6~2.0，严禁超高权重），弱化次要背景用 `0.5::...::` ~ `0.8::...::`。',
  '- 最多 22 个角色；专注单格构图，严禁混入 `2koma / 4koma` 多格分镜。',
  '- 禁止填写 `nlPrompt`（NAI 后端不使用该字段）。',
].join('\n') + '\n\n' + sharedCoreVisualRules + '\n\n' + naiUcDivisionRule;

const naiV45Rules = (mode: WorkflowMode) => [
  '为 NovelAI Diffusion V4.5 Full 编写英文 Danbooru 标签主导、简短英文自然语言补充的提示词。',
  '- 分工与 512 token 预算：`basePrompt` 写分级前缀与 `rating:`、人数、整体关系、背景、单选景别机位与光影；每个出场主体单独放入 `characters` 承载私有特征、可见着装、动作、表情与单一视线。`basePrompt` 与全部 `characters` 合计保持在约 512 T5 tokens 内，单人可详写，多人优先保身份、核心互动、关键着装与空间关系并压缩背景装饰；不重复堆叠画质词或编造画师名。',
  '- 标签主导＋短句补足：身份、着装、体位、景别、机位优先用标准 Danbooru 标签，仅在标签拼不出的力学/空间关系处补 1~2 句简短英文。',
  '- 多角色互动：`basePrompt` 声明整体人数与关系；各 `characters` 用高频标准短词 `source#action` / `target#action` / `mutual#action` 严格配对标明施受方，并分写手部动作与双边受力对齐。',
  '- 权重克制：仅对易丢核心词用 `1.1::...::` ~ `1.5::...::` 纠偏，次要元素用 `0.5::...::` ~ `0.8::...::`。',
  ...(mode === 'illustration' ? ['- 仅支持英文文字渲染；如需文字，在 `basePrompt` 含 `text, english text` 并在最末尾换行用 `Text: ...`（≤118 字符）。'] : []),
  '- 最多 6 个角色。',
  '- 禁止填写 `nlPrompt`（NAI 后端不使用该字段）。',
].join('\n') + '\n\n' + sharedCoreVisualRules + '\n\n' + naiUcDivisionRule;

const naiMangaRules = [
  '为 NovelAI Diffusion V5 Full 编写「原生多格漫画页（Manga Page）」纯英文提示词（仅气泡台词 `Text:` 可用中文；禁止填写 `nlPrompt`）。',
  '- 仅用于 NAI V5 Full（最多 22 槽，总预算 ≤1471 tokens），默认按竖页多格构图设计。',
  '- `basePrompt` 固定词序（严禁颠倒或遗漏分级）：① 四级分级前缀与 `rating:`（显式露点/性行为必须以 `nsfw, uncensored, rating:explicit` 开头，绝不可漏）→ ② 标准页级去重人数（如 `1girl, 1boy`、`2girls`，严禁写 `solo` 或生造 `2persons`）→ ③ `manga, manga page, comic, border, irregular panels` → ④ 1 句清晰英文版式布局句（优先竖页 3 格：`The page is a vertical manga page with narrow white gutters, divided into three panels: two panels side by side across the top row, and one wide panel across the bottom.`）→ ⑤ 15~25 词全局舞台、核心动作基调与主光影句 → ⑥ 如需画内对白，最末尾换行按从左到右、从上到下顺序汇总 `Text:` 块。',
  '- 多段正文「单拍压缩」铁律：若选中文本包含多段对话或连续过程，严禁把多轮动作硬塞进同一页！只抽取最具张力的 1 个核心情绪/动作节拍拆成 3 格（例：格 1 表情反应特写 + 格 2 关键动作/接触细节 + 格 3 主体定格）；每页台词最多 1~2 句简短对白（单句 ≤12 字、全页 ≤24 字），其余留白。',
  '- 格面积 × 景别红线与高危禁令：小格仅限 `tight close-up / close-up / upper body` 配 `blurry background` 或速度线/纯色底，严禁写 `scenery`；仅通栏大格画全身或双人完整体位。多格页严禁写镜面反射（`mirror / reflection` 极易画成多余人物）；严禁在同一格叠加互斥力学（如男方胸贴背的同时要求女方全身大幅后仰露胸）。',
  '- 跨格分槽、局部静态裁剪与坐标绑定（支持同角色跨格重复建槽）：',
  '  - 每个画格中的主体单独占 1 个 `characters` 槽，`dynamicOverride` 必须以 `In the <画格方位与大小> panel, <景别>:` 开头，单槽控制在 45~75 英文词并按本格景别裁剪画外部位。',
  '  - 局部无脸特写格（如仅拍手、脚、下身、胸或局部接触，镜头不含人物脸与头发）**必须**在槽位设 `suppressStatic: true`（跳过角色静态外貌展开以防脸/发/眼/无关身材污染），且**严禁**写视线方向（`looking off-frame...`）或面部标签。',
  '  - 每个槽位必须提供所在画格的归一化中心点 `center: { x, y }`（范围 `0.05~0.95`，如左上 `{x:0.25,y:0.25}`、右上 `{x:0.75,y:0.25}`、下通栏 `{x:0.5,y:0.75}`；同格双人可轻微左右错开如 `0.38 / 0.62`）。',
  '- 180° 轴线与视线（仅限露脸槽）：左格露脸角色朝右、右格露脸角色朝左；邻格对话写 `looking off-frame to the right/left`（禁写 `looking at another`）。',
  '- 气泡与必填 Char UC：说话槽末尾补 `. Round white speech bubble with black text next to the character\'s head.` 并换行 `Text: 简短台词`；**所有无台词槽的 `characters[].negative` 必须包含 `speech bubble, text`**，局部特写槽必排不可见部位（如 `crotch focus` 排 `face, eyes, hair, head`；脸部特写排 `lower body, feet, shoes`），非看镜头露脸槽必排 `looking at viewer`，同格多角色必用 `1.3::...::` 互斥对方 1~2 个标志特征。',
].join('\n') + '\n\n' + sharedCoreVisualRules + '\n\n' + naiUcDivisionRule;

const animaRules = [
  '为 ComfyUI Anima 生成英文标签 `basePrompt`、角色槽 `characters` 与英文自然语言 `nlPrompt`（Description）。',
  '- 标签规则（`basePrompt` 与 `characters`）：关联度高的标签跨分类相邻排列；保留 Danbooru 复合标签；将中文意象转译为明确视觉标签；禁止质量词（`masterpiece` 等）与画师名。',
  '- `basePrompt` 写分级前缀与 `rating:`、情境、计数、关系、场景背景（现实地点≥2 个环境细节，特写可虚化）、单选景别机位与光影。',
  '- `characters` 为每个出场互动主体单独写外观（名录角色不复述静态外貌）、可见着装、拆解后的肢体动作、表情与单一视线；不要填写 `characters[].negative`。',
  '- `nlPrompt`（Description）：用 6~12 句（按复杂度增减）符合自然语言 4 条硬标准的英文客观描述镜头直接拍到的画面事实（谁在画面里、彼此正在做什么、衣物层次与空间关系）；以具体对象为主语，只写画面可见之物，可含层级关系（`layered over...`）。',
].join('\n') + '\n\n' + sharedCoreVisualRules + '\n\n' + globalOnlyUcRule;

const mossRules = [
  '为 ComfyUI Moss 编写清晰、具体、连贯的英文自然语言 `basePrompt`，直接描述镜头可见的场景、人物空间关系、动作、构图、光线与氛围。',
  '- 每个出场互动主体放入 `characters`（名录角色只引用 `@角色名` 不复述静态外貌，未入名录的同框角色也需建槽并在 `dynamicOverride` 中用英文自然语言描述外貌、着装与动作）；不要填写 `characters[].negative`。',
  '- 明确分级与视觉直白度：严禁对正文中的裸露、着装滑落或亲密互动做委婉删改，用准确客观的英文画面描写呈现姿态、暴露状态与表情细节；全局排除项统一写入条目 `negative`。',
  '- 严格遵循自然语言 4 条硬标准与可见性清理，不写被裁切或遮挡的不可见部位，不堆砌无关画质词。',
].join('\n') + '\n\n' + sharedCoreVisualRules + '\n\n' + globalOnlyUcRule;

const openaiRules = [
  '为 OpenAI 兼容生图模型编写清晰、连贯的英文自然语言 `basePrompt`，聚焦镜头中真实可见的主体、空间布局、动作交互、构图景别、光线与环境细节。',
  '- 自然语言 4 条硬标准：① 只写镜头拍得到的物理事实（禁因果/目的/心理活动/时间先后）；② 一句一事实、句号 `.` 切开（禁长从句套娃）；③ 零空洞水词；④ 多人主串用发色或显眼服饰点名，禁模糊代词混指。',
  '- 每个出场互动主体放入 `characters`（名录角色使用 `@角色名` 引用且不复述静态外貌；未入名录的同框互动角色同样建槽并在 `dynamicOverride` 描述本次外观、服装与动作）。',
  '- 严格按景别、朝向与遮挡控制可见内容，不描述镜头外或被遮挡的细节；每件服装写清颜色、款式、长度与状态；不得猜测具体像素宽高。',
  '- OpenAI 兼容接口不使用负面提示词字段：不要填写条目 `negative` 或 `characters[].negative`，需要避免的干扰元素请直接用正面视觉描述约束（如简洁背景、明确视线与空手状态）。',
].join('\n');

export const DEFAULT_LLM_PRESETS: LlmPromptPreset[] = [
  {
    id: 'nai-v5-illustration', name: 'NAI V5 Full 单图预设', builtin: true, backendType: 'nai', mode: 'illustration',
    note: '适配 NovelAI V5 Full 单图：标签＋分层自然语言构图、四级 rating、多角色交互与完整 UC 分工',
    systemRules: naiV5Rules('illustration'),
    extraRules: '', contextTemplate: illustrationContextTemplate,
  },
  {
    id: 'nai-v45-illustration', name: 'NAI V4.5 Full 单图预设', builtin: true, backendType: 'nai', mode: 'illustration',
    note: '适配 NovelAI V4.5 Full 单图：标签主导＋简短英文关系、512 token 精炼预算与四级 rating/UC 规范',
    systemRules: naiV45Rules('illustration'),
    extraRules: '', contextTemplate: illustrationContextTemplate,
  },
  {
    id: 'nai-v5-manga', name: 'NAI V5 一图多格预设', builtin: true, backendType: 'nai', mode: 'illustration',
    note: '适配 NovelAI V5 Full 单图多格：一张图直出 3~4 格分镜、同角色跨格分槽、180° 轴线与画内气泡',
    systemRules: naiMangaRules,
    extraRules: '', contextTemplate: illustrationContextTemplate,
  },
  {
    id: 'comfy-anima-illustration', name: 'ComfyUI Anima 单图预设', builtin: true, backendType: 'comfyui', mode: 'illustration',
    note: '适配 ComfyUI Anima 单图：Danbooru 标签 basePrompt ＋ 镜头事实英文自然语言 nlPrompt（全局负向）',
    systemRules: animaRules,
    extraRules: '', contextTemplate: illustrationContextTemplate,
  },
  {
    id: 'comfy-moss-illustration', name: 'ComfyUI Moss 单图预设', builtin: true, backendType: 'comfyui', mode: 'illustration',
    note: '适配 ComfyUI Moss 单图：连贯英文自然语言描述、四级直白表达与全局负向规范',
    systemRules: mossRules,
    extraRules: '', contextTemplate: illustrationContextTemplate,
  },
  {
    id: 'openai-illustration', name: 'OpenAI 自然语言单图预设', builtin: true, backendType: 'openai', mode: 'illustration',
    note: '适配 OpenAI 兼容生图单图：清晰英文自然语言镜头描述与多角色空间关系（无负面词字段）',
    systemRules: openaiRules,
    extraRules: '', contextTemplate: illustrationContextTemplate,
  },
  {
    id: 'nai-v5-comic', name: 'NAI V5 Full 分镜漫画预设', builtin: true, backendType: 'nai', mode: 'comic',
    note: '适配 NovelAI V5 Full 分镜漫画：剧情拆 2~4 格独立单图＋矢量气泡，内含 NAI V5 标签与完整 UC 规范',
    systemRules: buildComicDirectorRules(true) + '\n\n' + naiV5Rules('comic'),
    extraRules: '', contextTemplate: comicContextTemplate,
  },
  {
    id: 'nai-v45-comic', name: 'NAI V4.5 Full 分镜漫画预设', builtin: true, backendType: 'nai', mode: 'comic',
    note: '适配 NovelAI V4.5 Full 分镜漫画：剧情拆 2~4 格独立单图＋矢量气泡，内含 512 token 精炼标签规范',
    systemRules: buildComicDirectorRules(true) + '\n\n' + naiV45Rules('comic'),
    extraRules: '', contextTemplate: comicContextTemplate,
  },
  {
    id: 'comfy-anima-comic', name: 'ComfyUI Anima 分镜漫画预设', builtin: true, backendType: 'comfyui', mode: 'comic',
    note: '适配 ComfyUI Anima 分镜漫画：剧情拆 2~4 格独立单图＋矢量气泡，每格同步生成标签与 nlPrompt',
    systemRules: buildComicDirectorRules(true) + '\n\n' + animaRules,
    extraRules: '', contextTemplate: comicContextTemplate,
  },
  {
    id: 'comfy-moss-comic', name: 'ComfyUI Moss 分镜漫画预设', builtin: true, backendType: 'comfyui', mode: 'comic',
    note: '适配 ComfyUI Moss 分镜漫画：剧情拆 2~4 格独立单图＋矢量气泡，纯英文自然语言与全局负向',
    systemRules: buildComicDirectorRules(true) + '\n\n' + mossRules,
    extraRules: '', contextTemplate: comicContextTemplate,
  },
  {
    id: 'openai-comic', name: 'OpenAI 自然语言分镜漫画预设', builtin: true, backendType: 'openai', mode: 'comic',
    note: '适配 OpenAI 兼容生图分镜漫画：剧情拆 2~4 格独立单图＋矢量气泡，纯英文自然语言（无负面词）',
    systemRules: buildComicDirectorRules(false) + '\n\n' + openaiRules,
    extraRules: '', contextTemplate: comicContextTemplate,
  },
];

export const DEFAULT_STYLE_PRESETS: StylePreset[] = [
  {
    id: 'nai-default-style', name: 'NAI 默认画风', builtin: true, backendType: 'nai', modeScope: 'all',
    positivePrefix: 'very aesthetic, masterpiece', positiveSuffix: 'no text', negativePrompt: NAI_V5_HEAVY_UC,
  },
  {
    id: 'nai-manga-clean', name: 'NAI 一图多格轻量底线', builtin: true, backendType: 'nai', modeScope: 'illustration',
    positivePrefix: 'best quality, very aesthetic, masterpiece, absurdres, clean lineart, delicate linework',
    positiveSuffix: '',
    negativePrompt: 'lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, logo, too many watermarks, negative space, blank page',
  },
  {
    id: 'comfy-default-style', name: 'ComfyUI 通用画风', builtin: true, backendType: 'comfyui', modeScope: 'all',
    positivePrefix: 'masterpiece, best quality, detailed illustration', positiveSuffix: '',
    negativePrompt: 'lowres, bad anatomy, bad hands, worst quality, low quality, jpeg artifacts, watermark, text',
  },
  {
    id: 'openai-default-style', name: 'OpenAI 通用画风', builtin: true, backendType: 'openai', modeScope: 'all',
    positivePrefix: 'High-quality anime illustration style, crisp linework, refined lighting and shading.',
    positiveSuffix: '', negativePrompt: '',
  },
];
export const DEFAULT_LLM_CONNECTIONS: LlmConnection[] = [];
export const DEFAULT_IMAGE_CONNECTIONS: ImageConnection[] = [
  { id: 'nai-official', type: 'nai', name: 'NovelAI 官方', endpoint: 'https://image.novelai.net', autoAppendPath: true, timeoutMs: 120_000 },
];
export const DEFAULT_PROFILES: ModelProfile[] = [
  { id: 'nai-5', name: 'NAI V5', mode: 'illustration', backendType: 'nai', connectionId: 'nai-official', promptMode: 'tags', llmPresetId: '', defaultStylePresetId: '', defaultSize: 'portrait', naiParams: { model: 'nai-diffusion-5-full', steps: 23, scale: 5, cfgRescale: 0, sampler: 'k_euler_ancestral', noiseSchedule: 'karras', useCharCaptions: true } },
];

export function createDefaultSettings(): InkframeSettings {
  const defaults: InkframeSettings = {
    version: 1, textCleaning: createDefaultTextCleaningConfig(), theme: 'auto', showFloatingBall: false,
    activeLlmConnectionId: '', activeProfileId: 'nai-5', comicProfileId: '',
    contextPreviousMessages: 1, autoSelectOnAssistantMessage: false, autoSelectMaxSentences: 2,
    autoGenerateAfterPrompt: false, imageHistoryLimit: 500, llmConnections: DEFAULT_LLM_CONNECTIONS,
    imageConnections: DEFAULT_IMAGE_CONNECTIONS, profiles: DEFAULT_PROFILES, llmPresets: [],
    stylePresets: [], globalCharacters: [],
    floorStageEnabled: true, floorStageTheaterByDefault: false, floorStageStyle: 'auto',
    ttsEnabled: true, voiceLlmConnectionId: '', activeTtsProfileId: '', ttsReadingMode: 'audiobook', ttsScriptMode: 'rule',
    ttsAutoPlayOnAssistantMessage: false, ttsAutoContinueNextFloor: false, ttsPlaybackRate: 1,
    ttsStoragePolicy: 'auto', ttsCacheLimitMb: 200, ttsPrefetchCount: 1, ttsDirectorExtraRules: '',
    ttsConnections: [], ttsProfiles: [],
  };
  return JSON.parse(JSON.stringify(defaults));
}

export function isNativeMangaPreset(preset?: Pick<LlmPromptPreset, 'id' | 'systemRules'>): boolean {
  if (!preset) return false;
  return preset.id === 'nai-v5-manga'
    || /原生多格漫画页|manga,\s*manga page,\s*comic,\s*border,\s*irregular panels/i.test(preset.systemRules);
}

export function matchesLlmPresetForProfile(preset: Pick<LlmPromptPreset, 'backendType' | 'mode'>,
  backendType: BackendType, mode: WorkflowMode): boolean {
  return preset.backendType === backendType && preset.mode === mode;
}

export function matchesStylePresetForProfile(style: Pick<StylePreset, 'backendType' | 'modeScope'>,
  backendType: BackendType, mode: WorkflowMode): boolean {
  return style.backendType === backendType && (style.modeScope === 'all' || style.modeScope === mode);
}

export function isProfileCompatibleWithLock(profile: Pick<ModelProfile, 'backendType' | 'mode'>,
  mode: WorkflowMode, backendType: BackendType | undefined): boolean {
  return profile.mode === mode && (backendType === undefined || profile.backendType === backendType);
}

export function resolveAnnotationLock(annotation: Pick<SentenceAnnotation, 'comicPageId' | 'draft' | 'candidates'>,
  profiles: readonly ModelProfile[]): { mode: WorkflowMode; backendType?: BackendType } {
  const { draft } = annotation;
  const exactProfile = profiles.find(profile => profile.id === draft.profileId);
  return {
    mode: annotation.comicPageId ? 'comic' : (draft.mode ?? exactProfile?.mode ?? 'illustration'),
    backendType: draft.backendType ?? annotation.candidates.find(c => c.backendType)?.backendType ?? exactProfile?.backendType,
  };
}

export function resolveStoryboardLock(page: Pick<StoryboardPage, 'profileId' | 'backendType'>,
  linkedAnnotations: ReadonlyArray<Pick<SentenceAnnotation, 'draft' | 'candidates'>>,
  profiles: readonly ModelProfile[]): { mode: 'comic'; backendType?: BackendType } {
  const exactProfile = profiles.find(profile => profile.id === page.profileId);
  return {
    mode: 'comic',
    backendType: page.backendType
      ?? linkedAnnotations.find(a => a.draft.backendType)?.draft.backendType
      ?? linkedAnnotations.flatMap(a => a.candidates).find(c => c.backendType)?.backendType
      ?? exactProfile?.backendType,
  };
}

export function missingProfileMessage(mode: WorkflowMode): string {
  return mode === 'comic' ? '请先新建或选择分镜漫画模式模型方案' : '请先新建或选择单图模式模型方案';
}

export function resolveProfileForMode(config: Pick<InkframeSettings, 'profiles' | 'activeProfileId' | 'comicProfileId'>,
  mode: WorkflowMode, overrideProfileId?: string): ModelProfile {
  if (overrideProfileId) {
    const selected = config.profiles.find(profile => profile.id === overrideProfileId);
    if (!selected) throw new Error('指定的模型方案不存在');
    if (selected.mode !== mode) throw new Error('所选模型方案与当前模式不匹配');
    return selected;
  }
  const id = mode === 'comic' ? config.comicProfileId : config.activeProfileId;
  const profile = config.profiles.find(item => item.id === id && item.mode === mode)
    ?? config.profiles.find(item => item.mode === mode);
  if (!profile) throw new Error(missingProfileMessage(mode));
  return profile;
}

export function findBoundLlmPreset(config: Pick<InkframeSettings, 'llmPresets'>, profile: ModelProfile): LlmPromptPreset | undefined {
  return config.llmPresets.find(item => item.id === profile.llmPresetId &&
    matchesLlmPresetForProfile(item, profile.backendType, profile.mode));
}

export function resolveLlmPresetForProfile(config: Pick<InkframeSettings, 'llmPresets'>, profile: ModelProfile): LlmPromptPreset {
  const preset = findBoundLlmPreset(config, profile);
  if (preset) return preset;
  const available = config.llmPresets.some(item => matchesLlmPresetForProfile(item, profile.backendType, profile.mode));
  throw new Error(available ? '请先在模型方案中绑定匹配的提示词预设' : '请先在预设库新建或导入匹配的提示词预设');
}

export function findBoundStylePreset(config: Pick<InkframeSettings, 'stylePresets'>, profile: ModelProfile): StylePreset | undefined {
  return config.stylePresets.find(item => item.id === profile.defaultStylePresetId &&
    matchesStylePresetForProfile(item, profile.backendType, profile.mode));
}

export function resolveStyleForProfile(config: Pick<InkframeSettings, 'stylePresets'>, profile: ModelProfile): StylePreset {
  const style = findBoundStylePreset(config, profile);
  if (style) return style;
  const available = config.stylePresets.some(item => matchesStylePresetForProfile(item, profile.backendType, profile.mode));
  throw new Error(available ? '请先在模型方案中绑定匹配的画风预设' : '请先在预设库新建或导入匹配的画风预设');
}
