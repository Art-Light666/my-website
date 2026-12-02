/**
 * ═══════════════════════════════════════════════════════════════
 *   鸣潮敌人数据 —— 第三个地盘
 * ═══════════════════════════════════════════════════════════════
 *
 * 【说明】
 *   敌人不按「等级」算，而是按【世界等级】。
 *   同一个敌人，在世界等级 1 和 8 时，等级、血量、抗性都不同。
 *
 *   界面上选的是：敌人 + 世界等级（1~8）
 *   具体每个世界等级对应什么数值，在 dps-calc.js 里由你决定。
 *
 * 【字段】
 *
 *   id      英文标识，用来找图标：/tools/enemies/<id>.png
 *   name    显示名
 *   color   没图标时的色块颜色
 *   res     默认抗性（百分数），选中后自动填进界面「抗性 %」
 *   note    备注（可省略）
 *
 *   如果某个敌人的抗性随世界等级变化，可以直接在这里加：
 *     resByWorld: { 1: 10, 4: 15, 8: 20 }
 *   计算时用 getEnemyRes(enemyId, worldLevel) 取。
 *
 * 【图标】
 *   图片放 public/tools/enemies/ 下，命名 <id>.png
 *   没有图片会显示色块，不会裂图。
 * ═══════════════════════════════════════════════════════════════
 */

window.ENEMIES = [
	{
		id: "custom",
		name: "自定义",
		color: "#94a3b8",
		res: 10,
		def: 0,
		resByElement: { 气动: 10, 热熔: 10, 导电: 10, 衍射: 10, 湮灭: 10, 冷凝: 10 },
		note: "手动填",
	},
	{
		id: "crownless",
		name: "无冠者",
		color: "#ef4444",
		res: 10,
		def: 0,
		resByElement: { 气动: 40, 热熔: 10, 导电: 10, 衍射: 10, 湮灭: 10, 冷凝: 10 },
	},
	{
		id: "bell-turtle",
		name: "鸣钟之龟",
		color: "#38bdf8",
		res: 10,
		def: 0,
		resByElement: { 气动: 10, 热熔: 10, 导电: 10, 衍射: 10, 湮灭: 10, 冷凝: 40 },
	},
	{
		id: "feilian",
		name: "飞廉之猩",
		color: "#22c55e",
		res: 10,
		def: 0,
		resByElement: { 气动: 40, 热熔: 10, 导电: 10, 衍射: 10, 湮灭: 10, 冷凝: 10 },
	},
	{
		id: "sentry",
		name: "燎照之骑",
		color: "#f97316",
		res: 10,
		def: 0,
		resByElement: { 气动: 10, 热熔: 40, 导电: 10, 衍射: 10, 湮灭: 10, 冷凝: 10 },
	},
	{
		id: "mephis",
		name: "无归的谬误",
		color: "#a855f7",
		res: 10,
		def: 0,
		resByElement: { 气动: 10, 热熔: 10, 导电: 10, 衍射: 10, 湮灭: 40, 冷凝: 10 },
	},
	{
		id: "heron",
		name: "哀声鸷",
		color: "#eab308",
		res: 10,
		def: 0,
		resByElement: { 气动: 40, 热熔: 10, 导电: 10, 衍射: 40, 湮灭: 10, 冷凝: 10 },
	},
	{
		id: "tempest",
		name: "梦魇·无冠者",
		color: "#ec4899",
		res: 10,
		def: 0,
		resByElement: { 气动: 10, 热熔: 10, 导电: 40, 衍射: 10, 湮灭: 10, 冷凝: 10 },
	},
];

/** 按 id 找敌人 */
function getEnemy(id) {
	return (window.ENEMIES || []).find(function (e) {
		return e.id === id;
	});
}

/**
 * 取某敌人在某世界等级下的抗性
 * 优先用 resByWorld，没有就退回固定的 res
 * 返回百分数（10 表示 10%）
 */
function getEnemyRes(enemyId, worldLevel) {
	const e = getEnemy(enemyId);
	if (!e) return 0;
	if (e.resByWorld && typeof e.resByWorld[worldLevel] === "number") {
		return e.resByWorld[worldLevel];
	}
	return typeof e.res === "number" ? e.res : 0;
}

/**
 * 取某敌人对某属性的抗性（百分数）
 * 优先用 resByElement，没有就退回 res
 */
function getEnemyResByElement(enemyId, element) {
	const e = getEnemy(enemyId);
	if (!e) return 0;
	if (e.resByElement && typeof e.resByElement[element] === "number") {
		return e.resByElement[element];
	}
	return typeof e.res === "number" ? e.res : 0;
}
