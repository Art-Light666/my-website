/**
 * ═══════════════════════════════════════════════════════════════
 *   鸣潮角色数据 —— 你的第二个地盘
 *   加角色、改技能倍率，都在这个文件里改，界面会自动跟着变
 * ═══════════════════════════════════════════════════════════════
 *
 * 【一个角色的字段】
 *
 *   id        英文标识，用来找头像：/tools/avatars/<id>.png
 *   name      显示名
 *   element   属性（气动/热熔/导电/衍射/湮灭/冷凝）
 *   color     元素主题色，没头像时用这个颜色画色块
 *   skills    技能列表，每项：
 *                id     英文标识
 *                name   技能名
 *                ratio  技能倍率（百分数，100 = 100%）
 *                hits   段数（可选，默认 1）
 *
 * 【关于倍率】
 *   下面填的是【示例值】，一定要按游戏里技能描述改成真实数值。
 *   改错了计算就不准，但界面不会坏。
 *
 * 【关于头像】
 *   把图片放到 public/tools/avatars/ 下，命名成 <id>.png
 *   比如忌炎就是 /tools/avatars/jiyan.png
 *   没有图片会自动显示元素色块，不会出现裂图。
 * ═══════════════════════════════════════════════════════════════
 */

window.CHARACTERS = [
	{
		id: "jiyan",
		name: "忌炎",
		element: "气动",
		color: "#22d3ee",
		skills: [
			{ id: "normal", name: "普攻", ratio: 45, hits: 4 },
			{ id: "skill", name: "共鸣技能", ratio: 120 },
			{ id: "ult", name: "共鸣解放", ratio: 210 },
			{ id: "intro", name: "变奏技能", ratio: 100 },
		],
	},
	{
		id: "changli",
		name: "长离",
		element: "热熔",
		color: "#f97316",
		skills: [
			{ id: "normal", name: "普攻", ratio: 50, hits: 3 },
			{ id: "skill", name: "共鸣技能", ratio: 135 },
			{ id: "ult", name: "共鸣解放", ratio: 240 },
			{ id: "intro", name: "变奏技能", ratio: 110 },
		],
	},
	{
		id: "yinlin",
		name: "吟霖",
		element: "导电",
		color: "#a855f7",
		skills: [
			{ id: "normal", name: "普攻", ratio: 40, hits: 4 },
			{ id: "skill", name: "共鸣技能", ratio: 110 },
			{ id: "ult", name: "共鸣解放", ratio: 190 },
			{ id: "intro", name: "变奏技能", ratio: 95 },
		],
	},
	{
		id: "jinshi",
		name: "今汐",
		element: "衍射",
		color: "#eab308",
		skills: [
			{ id: "normal", name: "普攻", ratio: 48, hits: 3 },
			{ id: "skill", name: "共鸣技能", ratio: 125 },
			{ id: "ult", name: "共鸣解放", ratio: 225 },
			{ id: "intro", name: "变奏技能", ratio: 105 },
		],
	},
	{
		id: "camellya",
		name: "椿",
		element: "湮灭",
		color: "#ec4899",
		skills: [
			{ id: "normal", name: "普攻", ratio: 55, hits: 4 },
			{ id: "skill", name: "共鸣技能", ratio: 130 },
			{ id: "ult", name: "共鸣解放", ratio: 215 },
			{ id: "intro", name: "变奏技能", ratio: 100 },
		],
	},
	{
		id: "rover",
		name: "漂泊者",
		element: "衍射",
		color: "#eab308",
		skills: [
			{ id: "normal", name: "普攻", ratio: 42, hits: 4 },
			{ id: "skill", name: "共鸣技能", ratio: 115 },
			{ id: "ult", name: "共鸣解放", ratio: 200 },
			{ id: "intro", name: "变奏技能", ratio: 98 },
		],
	},
	{
		id: "yangyang",
		name: "秧秧",
		element: "冷凝",
		color: "#38bdf8",
		skills: [
			{ id: "normal", name: "普攻", ratio: 38, hits: 3 },
			{ id: "skill", name: "共鸣技能", ratio: 105 },
			{ id: "ult", name: "共鸣解放", ratio: 175 },
			{ id: "intro", name: "变奏技能", ratio: 90 },
		],
	},
	{
		id: "xiangliyao",
		name: "相里要",
		element: "气动",
		color: "#22d3ee",
		skills: [
			{ id: "normal", name: "普攻", ratio: 46, hits: 4 },
			{ id: "skill", name: "共鸣技能", ratio: 118 },
			{ id: "ult", name: "共鸣解放", ratio: 205 },
			{ id: "intro", name: "变奏技能", ratio: 102 },
		],
	},
];

/** 按 id 找角色 */
function getCharacter(id) {
	return (window.CHARACTERS || []).find(function (c) {
		return c.id === id;
	});
}

/** 找某个角色某个技能的倍率 */
function getSkillRatio(charId, skillId) {
	const c = getCharacter(charId);
	if (!c) return null;
	const s = (c.skills || []).find(function (x) {
		return x.id === skillId;
	});
	if (!s) return null;
	return (s.ratio || 0) * (s.hits || 1);
}
