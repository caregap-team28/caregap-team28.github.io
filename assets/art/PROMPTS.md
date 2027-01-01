# 繪圖指示詞：台灣手繪動畫風（原創角色）

參考方向：王小棣導演《魔法阿媽》（1998）代表的 1990 年代台灣手繪動畫氛圍。
只參考整體畫法，**角色、造型、場景與構圖皆為原創**，不使用該片角色、劇照或標題字。
本專案的圖由 `tools/make_art.py` 產生；以下指示詞供日後用生圖工具製作更精緻版本。指示詞本身不寫片名或創作者姓名。

## 1. 主指示詞（每張圖都貼在最前面）

**中文**
> 1990 年代台灣手繪賽璐珞動畫風格。人物用細而清楚的深色線條、平塗上色、一層硬邊陰影；表情與肢體誇張生動（開懷大笑、雙手抱臉、垂肩嘆氣、汗滴），大眼白、小瞳孔；長輩皮膚偏暖赭色、有皺紋、微微前傾。背景是另外手繪的水彩膠彩質感，比人物更多筆觸與紙紋：舊木板牆、鐵窗花、磨石子地、花磚。色彩濃郁，暖橘、磚紅、青綠，夜景用深紫藍配一束暖燈。台灣一般家庭，長輩有尊嚴。橫幅 2:1。

**English**
> 1990s Taiwanese hand-drawn cel animation look. Characters with thin crisp dark linework, flat cel colour and a single hard-edged shadow tone; broad exaggerated acting (belly laughs, hands clutching cheeks, slumped sighs, sweat drops), large eye whites and small pupils; elders with warm ochre skin, wrinkles and a slight forward stoop. Separately hand-painted gouache backgrounds with more brush texture than the characters: old wood panelling, ornamental iron window grilles, terrazzo floor, patterned tiles. Rich warm orange, brick red and teal; night scenes in deep purple-blue with one warm lamp. An ordinary Taiwanese home, elders portrayed with dignity. Original characters. Wide 2:1.

## 2. 色票
| 名稱 | 色碼 | 用途 |
|---|---|---|
| 米紙 | #fbf0dc | 背景 |
| 墨棕 | #24140f | 輪廓、內文 |
| 朱紅 | #a8282c | 標題、警示 |
| 夜紫 | #3d2c63 | 主要按鈕 |
| 暖橘 | #f29a2e | 強調 |
| 青綠 | #2f7a6c | 夜景、次要 |

## 3. 角色設定（固定不變，跨圖一致）
- **阿公**：禿頂兩側白髮、圓框眼鏡、米白汗衫、灰長褲。
- **阿嬤**：灰白包頭、紫紅花布衫。
- **女兒**：約四十歲、馬尾、芥黃上衣、靛藍褲。
- **兒子**：短髮、墨綠上衣。
- **看護**：齊耳黑髮、淺藍工作服，畫成專業工作者。
- **個管師**：包頭、白上衣、芥黃識別證（不畫任何真實醫院標誌）。

## 4. 場景指示詞
| 檔名 | 指示詞（接在主指示詞後） |
|---|---|
| scene-living | 老公寓客廳，下午光線。阿公坐藤椅、旁有助行器，阿嬤站著，女兒剛下班進門。鐵窗花、撕日曆、電鍋。 |
| scene-hosp | 復健病房。阿公半坐在床上，個管師拿著一張單子解說，女兒神情擔心但專注。 |
| scene-bath | 花磚浴室，地上有水漬。阿嬤扶著助行器小心走，牆上有黃色扶手。不畫跌倒瞬間。 |
| scene-day | 紅磚老公寓門口，盆栽、綠色鐵門。看護陪阿公出門散步。 |
| scene-night | 深夜臥室，小檯燈，鐵窗外有月亮。阿公醒著，女兒很累但仍在床邊。 |
| scene-stairs | 沒有電梯的公寓樓梯間。阿嬤和兒子抬頭看著樓梯。 |
| scene-bills | 餐桌上一疊帳單和零錢。女兒、兒子、阿嬤一起發愁。不畫出真實金額或銀行標誌。 |
| scene-family | 紅色圓餐桌，全家和個管師坐在一起討論，桌上有電鍋和碗，氣氛是有辦法了。 |

## 5. 圖示指示詞
> 同一風格的 UI 圖示，單一物件、置中、透明背景、64×64 下仍可辨識、不含文字。
物件：夾板清單、下降折線圖、兩人與硬幣、週曆、翻開的書、連結、放大鏡打勾。

## 6. 排除項目（negative prompt）
> 任何既有動畫或漫畫角色、紅帽黃點造型的阿嬤、電影劇照構圖、電影標題字、品牌標誌、真實醫院或政府識別、名人臉孔、寫實照片感、血腥或傷口特寫、哭喊誇張表情、簡體字、日式或中式古裝元素、文字浮水印。

## 7. 使用檢查表
- [ ] 角色服裝與設定一致
- [ ] 圖中文字為正確的繁體中文（生圖工具常寫錯，建議不讓它產生文字）
- [ ] 沒有品牌、真人或醫院標誌
- [ ] 手機寬度下仍看得懂
- [ ] 記錄使用的工具與授權條款
