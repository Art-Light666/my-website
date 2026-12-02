/**
 * ═══════════════════════════════════════════════════════════════
 *   鸣潮敌人数据 —— 第三个地盘
 * ═══════════════════════════════════════════════════════════════
 *
 * 【字段】
 *
 *   id      英文标识，用来找图标：/tools/enemies/<id>.png
 *   name    显示名
 *   color   没图标时的色块颜色
 *   level   默认等级
 *   res     默认抗性（百分数），选中后会自动填进界面的「敌人抗性 %」
 *   note    备注（显示在图标下面，可省略）
 *
 * 【关于抗性】
 *   下面填的是【示例值】，真实抗性要按游戏内敌人面板改。
 *   不同敌人对不同属性抗性不一样，这里先统一成一个数值，
 *   选中后你可以在界面上手动改。
 *
 * 【关于图标】
 *   图片放 public/tools/enemies/ 下，命名 <id>.png
 *   没有图片会自动显示色块，不会裂图。
 * ═══════════════════════════════════════════════════════════════
 */

window.ENEMIES = [
	{
		id: "custom",
		name: "自定义",
		color: "#94a3b8",
		level: 90,
		res: 10,
		note: "手动填",
	},
	{
		id: "crownless",
		name: "无冠者",
		color: "#ef4444",
		level: 90,
		res: 10,
	},
	{
		id: "bell-turtle",
		name: "鸣钟之龟",
		color: "#38bdf8",
		level: 90,
		res: 10,
	},
	{
		id: "feilian",
		name: "飞廉之猩",
		color: "#22c55e",
		level: 90,
		res: 10,
	},
	{
		id: "sentry",
		name: "燎照之骑",
		color: "#f97316",
		level: 90,
		res: 10,
	},
	{
		id: "mephis",
		name: "无归的谬误",
		color: "#a855f7",
		level: 90,
		res: 10,
	},
	{
		id: "heron",
		name: "哀声鸷",
		color: "#eab308",
		level: 90,
		res: 10,
	},
	{
		id: "tempest",
		name: "梦魇·无冠者",
		color: "#ec4899",
		level: 90,
		res: 10,
	},
];

function getEnemy(id) {
	return (window.ENEMIES || []).find(function (e) {
		return e.id === id;
	});
}
