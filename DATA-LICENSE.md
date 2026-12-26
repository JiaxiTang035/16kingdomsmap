# 数据来源与许可

代码和自行整理的数据用 MIT（见 `LICENSE`）。下面这些文件含有第三方内容，请按各自的许可使用。

| 文件 | 来源 | 许可 |
|---|---|---|
| `data/land.geojson` | Natural Earth 1:50m | 公共领域 |
| `data/rivers.json` | Natural Earth 1:10m；滇池、洱海与湟水、弱水、洮水、泗水、滹沱水、洛水的形状来自 OpenStreetMap | 整个文件按 ODbL 1.0，© OpenStreetMap contributors |
| `data/border.json` | 用公开高程数据和上面的河流推算 | 按 ODbL 1.0，© OpenStreetMap contributors |
| `data/relief.webp` | AWS Terrain Tiles（Mapzen），含 SRTM、GMTED2010、ETOPO1 | 公开数据，使用时请注明来源 |
| `data/jun.json`、`geo/jun_seats.geojson` | 郡名、郡治和今地摘自或概括自中文维基百科，每条附条目链接；坐标多取自维基数据（CC0），另有 92 条按《简明中国历史地图集》量取、43 条大致标出，都是近似位置 | 今地说明按 CC BY-SA 4.0 |
| `database/sixteen_kingdoms.sqlite` | 史书原文来源同 `data/events.json`（见下），其余为自行整理 | 《资治通鉴》原文的点校部分按 CC BY-SA 4.0，自行整理部分按 MIT |
| `lib/d3.min.js` | d3 7.9.0 | ISC，见 `lib/LICENSES.txt` |
| `lib/serif.woff2`、`lib/sans.woff2` | Noto Serif SC、Noto Sans SC 子集 | SIL OFL 1.1，见 `lib/LICENSES.txt` |

其余数据（疆域归属、州、大事件、政权、城市）是自行整理的：

- 依据《晋书》《宋书》《魏书》《资治通鉴》等古籍，以及维基百科条目所载的史实，文字自行撰写。
- `data/events.json` 里的 `y`（史书原文）：古籍正文属公有领域。《资治通鉴》录自维基文库点校本（CC BY-SA 4.0），《晋书》录自 [NiuTrans/Classical-Modern](https://github.com/NiuTrans/Classical-Modern)（MIT），两者互校后改正了明显的错字，并由繁体转成简体。
- 《简明中国历史地图集》（谭其骧主编）只用来对照归属和量取部分郡治的大致位置，没有收录或描摹它的图。
- 疆域、国界、州界都是示意，不是考证过的界线。

ODbL 1.0：https://opendatacommons.org/licenses/odbl/1-0/
CC BY-SA 4.0：https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hans
