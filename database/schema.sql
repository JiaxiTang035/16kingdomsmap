-- 十六国历史数据库 / Sixteen Kingdoms historical database
PRAGMA foreign_keys = ON;

-- 历史事件
CREATE TABLE 大事件 (
  id    INTEGER PRIMARY KEY,
  年份  INTEGER NOT NULL CHECK (年份 BETWEEN 304 AND 439),
  标题  TEXT NOT NULL,
  说明  TEXT NOT NULL
);

-- 每条事件的史书原文，一条事件可以有多段
CREATE TABLE 大事件原文 (
  大事件id INTEGER NOT NULL REFERENCES 大事件(id),
  出处     TEXT NOT NULL,
  原文     TEXT NOT NULL
);

-- 疆域变化：哪一年，哪些地方，从谁变成谁，依据是什么
CREATE TABLE 疆域变化 (
  id       INTEGER PRIMARY KEY,
  年份     INTEGER NOT NULL CHECK (年份 BETWEEN 304 AND 439),
  通鉴卷   TEXT NOT NULL,
  地方     TEXT NOT NULL,
  原来归谁 TEXT NOT NULL,
  变成谁   TEXT NOT NULL,
  依据     TEXT NOT NULL CHECK (依据 IN ('原文点到地名', '原文没点到地名', '推定')),
  原文     TEXT,          -- 没有直接原文时为 NULL
  出处     TEXT,          -- 没有直接原文时为 NULL
  备注     TEXT,
  大事件   TEXT           -- 相关事件的标题
);

-- 没有用来改地图的攻守记载，以及处理结论
CREATE TABLE 未采用记载 (
  id           INTEGER PRIMARY KEY,
  年份         INTEGER NOT NULL CHECK (年份 BETWEEN 304 AND 439),
  通鉴卷       TEXT NOT NULL,
  原文         TEXT NOT NULL,
  出处         TEXT,
  当年地图变化 TEXT,
  处理结论     TEXT
);

-- 一年一行的总表
CREATE TABLE 逐年总表 (
  年份     INTEGER PRIMARY KEY CHECK (年份 BETWEEN 304 AND 439),
  通鉴卷   TEXT NOT NULL,
  疆域变化 TEXT,
  核对说明 TEXT,
  原文     TEXT,
  年底各家 TEXT NOT NULL,
  大事件   TEXT
);

CREATE TABLE 来源 (
  名称     TEXT PRIMARY KEY,
  用在哪里 TEXT NOT NULL,
  许可     TEXT NOT NULL,
  链接     TEXT
);

CREATE INDEX idx_疆域变化_年份 ON 疆域变化(年份);
CREATE INDEX idx_大事件_年份 ON 大事件(年份);
CREATE INDEX idx_未采用记载_年份 ON 未采用记载(年份);
CREATE INDEX idx_大事件原文_事件 ON 大事件原文(大事件id);
