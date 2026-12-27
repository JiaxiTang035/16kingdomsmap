# 十六国逐年地图

304–439 年五胡十六国时期的逐年交互地图。纯静态页面：index.html + data/*.json，依赖 d3 v7（已放在 lib/ 里）。

## 本地运行
    python3 -m http.server   # 然后打开 http://localhost:8000

## 查地名
页面右上角可以搜城市、郡、州、山川，古名今名都行，选中后地图移过去并亮起来。

## 中英切换
右上角的 EN / 中文 按钮切换界面语言，也可以用 `?lang=en` 直接打开英文版。两种界面都能用中文、英文或拼音查地名。

## 数据
- `data/polities.json`：政权（起止年、都城及迁都年份、颜色、是否属十六国、年号 `nianhao`）、周边势力标注。
- `data/regions.json`：143 个地理区块。`seeds` 是代表点，页面据此生成 Voronoi 区块并裁到陆地；`tl` 是归属时间线 `[起始年, 政权id|null]`，每年取年底状况；可带第三项 `"臣属"`，表示只是归附、未设郡县（如 335–375 年前凉的西域、382–396 年的西域），地图上与直辖地同色。`loc` 是自立一方、不在所列政权里的地方势力 `[起, 止, 名字, 说明]`。`was` 是某年之前的旧名 `[年份, 旧名]`。
- `data/events.json`：逐年大事。`t` 标题，`d` 说明，`r` 是这件事引起归属变化的区块 id，右侧面板据此写出“哪块地从谁到谁”，`y` 是可折叠的史书原文，写成 `[[书名卷次, 摘录], …]`，`……` 是删节处，没有合适原文就不写。改 `tl` 的年份时这里要一起改。
- `data/en.json`：英文词典。`n` 是中文原文到英文的对照（政权、年号、地名、今地、注记、大事件、界面文字），`tl` 是时间轴短标题，`py` 是英文名不是拼音时（如龟兹 Kucha）可供搜索的拼音。页面内部一律用中文名，显示时才查这张表；改了中文文字，这里的键也要一起改。
- `data/zhou_own.json`：每块地每年属于哪个政权的哪个州。`names` 写成 `政权id|州名`；`cells` 与 `regions.json` 全部 `seeds` 依次对应，每格 `[起始年,序号,…]`，`-1` 表示没有设州或不知道；`seat` 是州治。据《晋书·地理志》《宋书·州郡志》《魏书·地形志》《资治通鉴》，对照《简明中国历史地图集》327、366、382、395、409 年图；辖郡不全的按州治推定。
- `data/zhou.json`：西晋末的州名表，`zhou_own.json` 缺失时用它。
- `data/cities.json`：重要城市古今对照与显示级别。级别 3 的地点只在当都城的年份显示；第六项是筑城年份，之前不显示。
- `data/jun.json`：西晋太康前后 172 个郡国，加上十六国时期新设或西晋后来增置的 70 个郡（不全）；梓潼、义阳、魏兴中途迁治，各分两条。郡名、郡治据维基百科《晋朝行政区划》；`modern` 是按出处条目摘录或概括的今地，`source` 为出处链接（其中 92 条的位置按《简明中国历史地图集》各分图量取，误差约 5–30 公里；另有 43 条按今地或该图集大致标出，见每条的 `coord_from`）；其余坐标取自维基数据中该现代地名的坐标（县级驻地或市中心，不是古城址实测位置）。`status`：`ok` 出处直接写明，`weak` 只给范围或间接对应，`pending` 未查到可靠出处（不上图），`nocoord` 今地已知但无坐标。只标郡治，不画郡界。 `from`/`to` 是起止显示年份，`gone` 是中间不显示的年份，`up` 表示标记放在同名城市的上方；设置年份没查到的写在 `note` 里。
- `data/land.geojson`：Natural Earth 1:50m 陆地轮廓（公共领域）。
- `data/rivers.json`：主要河流走向，取自 Natural Earth 1:10m（公共领域）并简化；黄河郑州以下、淮河下游沿用东汉以后故道的示意线。每条第三项为 1 的是大河，不开“山川”时也画；沂水、沭水下游、岷江成都段为示意。
- `data/relief.webp`：山形底图，灰度，中灰为平地；由 AWS Terrain Tiles（Mapzen）公开高程数据绘制，数据来源含 SRTM、GMTED2010、ETOPO1，是今天的地形。投影与页面相同，两角经纬度写在 `index.html` 的 `RLF`。

疆域为示意级，区块易手年份为近似值。修正方法：改 `tl` 里的年份；要更细的边界就给区块拆分或添加 seeds。

## 数据库

`database/sixteen_kingdoms.sqlite` 是整理和核对史料用的 SQLite 数据库，收录 468 条历史事件、388 条疆域变化和对应的史书原文，表结构和查询示例见 [`database/README.md`](database/README.md)。网页不读这个文件。

## 许可
代码和自行整理的数据用 MIT（见 `LICENSE`）。少数文件含第三方内容，要按原来的许可使用，逐个文件的说明见 `DATA-LICENSE.md`；d3 和字体的许可见 `lib/LICENSES.txt`。

## 叠加到 MapLibre / Mapbox / Leaflet

`geo/` 里是由数据生成的经纬度 GeoJSON（WGS84，RFC 7946），可以直接叠在 OpenFreeMap 等底图上：

- `geo/territories.geojson`：疆域。每个要素是一个政权在一段年份里的疆域，属性 `polity`、`name`、`color`、`sixteen`、`from`、`to`、`vassal`（是否仅为臣属）。
- `geo/zhou.geojson`：逐年州界（多边形，属性 `polity`、`name`、`seat`、`from`、`to`；按年份筛选同 territories）。
- `geo/jun_seats.geojson`：郡治点（属性含今地、出处和起止年份 `from`、`to`）。没有可靠的郡界资料，所以不提供郡界。
- `geo/cities.geojson`：城市点，属性 `name`（古名）、`modern`（今地）、`rank`、`capital_of`（`[{polity, from, to}]`）。

```js
const yf = y => ['all', ['<=', ['get', 'from'], y], ['>=', ['get', 'to'], y]];
map.addSource('sl16', { type: 'geojson', data: 'geo/territories.geojson' });
map.addLayer({ id: 'sl16-fill', type: 'fill', source: 'sl16', filter: yf(383),
  paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0.45 } });
map.addLayer({ id: 'sl16-line', type: 'line', source: 'sl16', filter: yf(383),
  paint: { 'line-color': '#3d2b20', 'line-width': 1.4 } });
map.addSource('zhou', { type: 'geojson', data: 'geo/zhou.geojson' });
map.addLayer({ id: 'zhou-line', type: 'line', source: 'zhou', filter: yf(383),
  paint: { 'line-color': '#1f3b35', 'line-width': 1, 'line-dasharray': [3, 2] } });
// 切换年份
function setYear(y) { map.setFilter('sl16-fill', yf(y)); map.setFilter('sl16-line', yf(y)); }
```

改了 `data/*.json` 之后重新生成：

    npm i d3-delaunay d3-geo polygon-clipping
    node tools/export-geojson.mjs .

山名、水名写在 `index.html` 的 `MOUNT`、`WATER` 里，水名用当时的叫法（如濡水即今滦河、西汉水即今嘉陵江、郁水即今西江），由“山川名”按钮单独开关。

湖泊在 `data/rivers.json` 的 `lakes` 里，名字在 `index.html` 的 `LAKE`。滇池、洱海与湟水、弱水、洮水、泗水、滹沱水、洛水的形状来自 OpenStreetMap（© OpenStreetMap contributors，ODbL），其余来自 Natural Earth；虚线圈为已消失或大变的湖泽，只示意位置。

`data/events.json` 里的 `b` 是点大事件时在地图上闪动的地点：`[地名, 经度, 纬度, 类别]`，类别 1 为水边（蓝）、2 为山（金）、不写为城市等（红）。位置为今地近似；参合陂有争议，标在岱海一带。

`data/border.json`：国界、州界的弯曲走向，按公开高程数据和河流推算（沿山脊、河流），替代原来的直线，仍是示意；没有这个文件时边界退回直线。改动 `regions.json` 的 `seeds` 后需要重算。
