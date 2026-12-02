/**
 * ═══════════════════════════════════════════════════════════════
 *   鸣潮 DPS 计算 —— 你的地盘
 *   只改 calcDamage 函数，界面不用碰
 * ═══════════════════════════════════════════════════════════════
 *
 * 【入参】input 对象：
 *
 *   input.character  角色 id（对应 characters.js）
 *   input.skill      技能 id
 *   input.charLv     角色等级（1~90，界面 − / + 调）
 *
 *   input.enemy      敌人 id（对应 enemies.js）
 *   input.worldLevel 世界等级（1~8）
 *   input.res        抗性百分数（选敌人时自动带出，可手改）
 *
 *   input.atk        攻击力（手填，来自游戏面板）
 *   input.ratio      技能倍率（百分数，选技能时自动带出，可手改）
 *   input.bonus      伤害加成（百分数）
 *   input.cr         暴击率（百分数）
 *   input.cd         暴击伤害（百分数）
 *   input.pen        防御穿透（百分数）
 *   input.duration   轴长（秒）
 *
 * 【可用的辅助函数】
 *   getCharacter(id)                取角色 { name, element, color, skills }
 *   getSkillRatio(charId, skillId)  取技能总倍率（已乘段数）
 *   getEnemy(id)                    取敌人 { name, res, resByWorld? }
 *   getEnemyRes(enemyId, worldLevel) 取该世界等级下的抗性
 *
 * 【返回】数组，每项一张结果卡片：
 *   { label, value, unit?, highlight?, tip? }
 * ═══════════════════════════════════════════════════════════════
 */

// ⚠️ 示例映射：世界等级 → 敌人等级
// 下面这张表是我编的占位数据，请按游戏实际数值替换
const ENEMY_LEVEL_BY_WORLD = {
	1: 20,
	2: 30,
	3: 40,
	4: 50,
	5: 60,
	6: 70,
	7: 80,
	8: 90,
};

function calcDamage(input) {
	const char = getCharacter(input.character);
	const enemy = typeof getEnemy === "function" ? getEnemy(input.enemy) : null;

	// 优先用技能表里的倍率，没有就用界面手填的
	const skillRatio = getSkillRatio(input.character, input.skill);
	const ratio = (skillRatio !== null ? skillRatio : input.ratio) / 100;

	const atk = input.atk;
	const bonus = 1 + input.bonus / 100;
	const cr = input.cr / 100;
	const cd = input.cd / 100;
	const pen = input.pen / 100;
	const res = input.res / 100;

	// 敌人等级由世界等级换算（示例映射）
	const enemyLv = ENEMY_LEVEL_BY_WORLD[input.worldLevel] || 90;
	const charLv = input.charLv;

	// 防御区：角色等级和敌人等级都影响这里
	const defense = (charLv + 100) / (charLv + 100 + (enemyLv + 100) * (1 - pen));
	// 抗性区
	const resist = 1 - res;

	const base = atk * ratio;
	const normal = base * bonus * defense * resist;
	const crit = normal * cd;
	const expect = base * bonus * (1 + cr * (cd - 1)) * defense * resist;
	const dps = expect / (input.duration || 1);

	return [
		{ label: "不暴击", value: normal },
		{ label: "暴击", value: crit },
		{ label: "期望伤害", value: expect, highlight: true, tip: "暴击率加权" },
		{ label: "DPS", value: dps, highlight: true, unit: "/秒", tip: input.duration + " 秒轴" },
		{
			label: "使用倍率",
			value: skillRatio !== null ? skillRatio : input.ratio,
			unit: "%",
			tip: (char ? char.name : "未选角色") + " / " + (enemy ? enemy.name : "未选敌人"),
		},
	];
}

window.calcDamage = calcDamage;
