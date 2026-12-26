# 十六国历史数据库 / Sixteen Kingdoms Database

`sixteen_kingdoms.sqlite` 收录 304–439 年的历史事件、疆域变化和对应的史书原文，用来整理史料、核对地图。网页本身不读这个文件，读的是 `data/*.json`。

*A SQLite database of historical events, territorial changes and their source passages, 304–439 CE. It was used to organise sources and check the map; the website itself reads `data/*.json`.*

## 表 / Tables

| 表 | 行数 | 内容 / Contents |
|---|---|---|
| `大事件` | 468 | 历史事件：年份、标题、说明 / Events |
| `大事件原文` | 656 | 每条事件的史书原文，`大事件id` 指向 `大事件.id` / Source passages for events |
| `疆域变化` | 388 | 哪一年、哪些地方、从谁变成谁、依据和原文 / Territorial changes with evidence |
| `未采用记载` | 226 | 没有用来改地图的攻守记载，其中 225 条写了处理结论 / Unused source records and how each was resolved |
| `逐年总表` | 136 | 一年一行：当年变化、核对说明、年底各家占哪里 / One row per year |
| `来源` | 3 | 原文录自哪里、什么许可 / Sources and licences |

建表语句在 [`schema.sql`](schema.sql)。

## 依据怎么分 / Evidence levels

`疆域变化.依据` 有三种：

| 依据 | 条数 | 意思 |
|---|---|---|
| `原文点到地名` | 217 | 附的原文里直接写到这些地方（至少一处） |
| `原文没点到地名` | 112 | 附的原文讲的是同一件事，但没有直接写地名 |
| `推定` | 59 | 史书没写全地点或年份，按前后史事推定；其中 6 条没有直接原文，`原文` 和 `出处` 为 NULL |

## 查询示例 / Example queries

```sql
-- 383 年哪些地方换了主人
SELECT 地方, 原来归谁, 变成谁, 依据 FROM 疆域变化 WHERE 年份 = 383;

-- 383 年的事件和史书原文
SELECT e.标题, s.出处, s.原文
FROM 大事件 e JOIN 大事件原文 s ON s.大事件id = e.id
WHERE e.年份 = 383;

-- 每种依据各占多少
SELECT 依据, COUNT(*) AS 条数,
       ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM 疆域变化), 1) AS 百分比
FROM 疆域变化 GROUP BY 依据;

-- 疆域变化最多的 10 年
SELECT 年份, COUNT(*) AS 变化数 FROM 疆域变化
GROUP BY 年份 ORDER BY 变化数 DESC, 年份 LIMIT 10;
```

## 说明 / Notes

- 每年按年底的状况记录，疆域是示意，不是考证过的界线。
- 整理和核对使用了 AI 辅助（Claude），没有逐条经过历史学者审核。*Compiled with AI assistance (Claude); not reviewed by academic historians.*
- 自行整理的内容用 MIT；《资治通鉴》原文的点校部分按 CC BY-SA 4.0，见 `来源` 表和仓库的 `DATA-LICENSE.md`。
