/**
 * ═══════════════════════════════════════════════════════════════
 *   鸣潮 DPS 计算 —— 你的地盘
 *   你只需要改这个文件里的 calcDamage 函数，界面不用碰
 * ═══════════════════════════════════════════════════════════════
 *
 * 【入参】input 是一个对象，字段和界面上的输入框一一对应：
 *
 *   input.atk        攻击力
 *   input.ratio      技能倍率（百分数，填 100 表示 100%）
 *   input.bonus      伤害加成（百分数）
 *   input.cr         暴击率（百分数）
 *   input.cd         暴击伤害（百分数）
 *   input.pen        防御穿透（百分数）
 *   input.res        敌人抗性（百分数）
 *   input.charLv     角色等级
 *   input.enemyLv    敌人等级
 *   input.duration   轴长（秒）
 *
 * 【返回】一个数组，每一项会变成界面上一张结果卡片：
 *
 *   { label: "期望伤害", value: 1822.5, unit: "", highlight: true, tip: "可选说明" }
 *
 *   - label      卡片标题（必填）
 *   - value      数字（必填，会四舍五入并加千分位）
 *   - unit       单位，比如 "抽" "秒" "%"（可省略）
 *   - highlight  true 用主题色高亮（可省略）
 *   - tip        卡片底部的小字（可省略）
 *
 * 【注意】这个函数出错时，界面会显示红色错误提示，不会白屏。
 * ═══════════════════════════════════════════════════════════════
 */

function calcDamage(input) {
	// ───── 下面是一份示例实现，随便改 ─────

	const atk = input.atk;
	const ratio = input.ratio / 100;
	const bonus = 1 + input.bonus / 100;
	const cr = input.cr / 100;
	const cd = input.cd / 100;
	const pen = input.pen / 100;
	const res = input.res / 100;

	// 防御区
	const defense = (input.charLv + 100) / (input.charLv + 100 + (input.enemyLv + 100) * (1 - pen));
	// 抗性区
	const resist = 1 - res;

	// 基础伤害 = 攻击力 × 技能倍率
	const base = atk * ratio;

	// 不暴击 / 暴击 / 期望
	const normal = base * bonus * defense * resist;
	const crit = normal * cd;
	const expect = base * bonus * (1 + cr * (cd - 1)) * defense * resist;

	const dps = expect / (input.duration || 1);

	return [
		{ label: "不暴击", value: normal },
		{ label: "暴击", value: crit },
		{ label: "期望伤害", value: expect, highlight: true, tip: "暴击率加权" },
		{ label: "DPS", value: dps, highlight: true, unit: "/秒", tip: input.duration + " 秒轴" },
	];
}

// 这两行别删——界面靠它找到你的函数
window.calcDamage = calcDamage;
