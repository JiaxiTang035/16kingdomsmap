# 十六国逐年地图

304–439 年五胡十六国时期的逐年交互地图。纯静态页面：index.html + data/*.json，依赖 d3 v7（CDN）。

## 本地运行
    python3 -m http.server   # 然后打开 http://localhost:8000

## 数据
- `data/polities.json`：政权（起止年、都城及迁都年份、颜色、是否属十六国）、周边势力标注。
- `data/regions.json`：约 50 个地理区块。`seeds` 是代表点，页面据此生成 Voronoi 区块并裁到陆地；`tl` 是归属时间线 `[起始年, 政权id|null]`。
- `data/zhou.json`：州名表；州界由 regions.json 每个代表点的 `zhou` 字段拼出（西晋末建置为基准）。
- `data/cities.json`：重要城市古今对照与显示级别。
- `data/jun.json`：西晋太康前后 172 个郡国。郡名、郡治据维基百科《晋朝行政区划》；`modern` 是出处条目原文所写的今地，`source` 为出处链接；坐标取自维基数据中该现代地名的坐标（县级驻地或市中心，不是古城址实测位置）。`status`：`ok` 出处直接写明，`weak` 只给范围或间接对应，`pending` 未查到可靠出处（不上图），`nocoord` 今地已知但无坐标。州界、郡界由郡治点生成。
- `research/`：查证脚本与中间结果（从中文维基批量读取条目原文、摘出含“今”的句子），便于复核。
- `data/land.geojson`：Natural Earth 1:50m 陆地轮廓（公共领域）。

疆域为示意级，区块易手年份为近似值。修正方法：改 `tl` 里的年份；要更细的边界就给区块拆分或添加 seeds。

## 许可
代码与数据的许可由项目维护者选定。陆地数据来自 Natural Earth（公共领域）。

## 叠加到 MapLibre / Mapbox / Leaflet

`geo/` 里是由数据生成的经纬度 GeoJSON（WGS84，RFC 7946），可以直接叠在 OpenFreeMap 等底图上：

- `geo/territories.geojson`：疆域。每个要素是一个政权在一段年份里的疆域，属性 `polity`、`name`、`color`、`sixteen`、`from`、`to`。
- `geo/zhou.geojson`：西晋末州界（多边形，属性 `zhou`、`name`）。
- `geo/jun_seats.geojson`、`geo/jun_areas.geojson`：郡治点与郡区块（属性含今地与出处）。
- `geo/cities.geojson`：城市点，属性 `name`（古名）、`modern`（今地）、`rank`、`capital_of`（`[{polity, from, to}]`）。

```js
const yf = y => ['all', ['<=', ['get', 'from'], y], ['>=', ['get', 'to'], y]];
map.addSource('sl16', { type: 'geojson', data: 'geo/territories.geojson' });
map.addLayer({ id: 'sl16-fill', type: 'fill', source: 'sl16', filter: yf(383),
  paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0.45 } });
map.addLayer({ id: 'sl16-line', type: 'line', source: 'sl16', filter: yf(383),
  paint: { 'line-color': '#3d2b20', 'line-width': 1.4 } });
map.addSource('zhou', { type: 'geojson', data: 'geo/zhou.geojson' });
map.addLayer({ id: 'zhou-line', type: 'line', source: 'zhou',
  paint: { 'line-color': '#1f3b35', 'line-width': 1, 'line-dasharray': [3, 2] } });
// 切换年份
function setYear(y) { map.setFilter('sl16-fill', yf(y)); map.setFilter('sl16-line', yf(y)); }
```

改了 `data/*.json` 之后重新生成：

    npm i d3-delaunay d3-geo polygon-clipping
    node tools/export-geojson.mjs .
