/**
 * ═══════════════════════════════════════════════════════════════
 *   鸣潮伤害计算 —— 公式实现
 * ═══════════════════════════════════════════════════════════════
 *
 * 【说明】库洛没有公开完整伤害公式，下面是社区逆向整理的版本
 *   （九游/NGA 等多处来源一致），也是目前各计算器通用的一套。
 *
 *   总伤害 = 基数区 × 倍率乘区 × 伤害加成乘区 × 伤害加深区
 *          × 暴击乘区 × 防御乘区 × 抗性乘区
 *
 *   ① 基数区      = 攻击力（面板最终值）
 *   ② 倍率乘区    = 技能倍率 × (1 + 倍率提升)
 *   ③ 伤害加成区  = 1 + 属性伤害加成 + 对应技能类型加成
 *   ④ 伤害加深区  = 1 + 伤害加深（延奏技能等，独立乘算）
 *   ⑤ 暴击乘区    = 暴击：×暴击伤害；不暴击：×1
 *                  期望 = 1 + 暴击率 × (暴击伤害 − 1)
 *   ⑥ 防御乘区    = (800 + 8×角色等级) / (怪物防御×(1−穿透) + 800 + 8×角色等级)
 *                  怪物防御 = 792 + 8×敌人等级
 *                  不穿透时化简为 (100 + 角色等级) / (199 + 敌人等级 + 角色等级)
 *   ⑦ 抗性乘区    = 1 − 抗性（抗性可为负，负抗性会增伤）
 *
 *   技能倍率以界面输入为准（选技能时会自动带出角色表里的倍率）。
 * ═══════════════════════════════════════════════════════════════
 */

// ⚠️ 世界等级 → 敌人等级（占位值，需按游戏实际数据填写）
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

	// 角色等级：界面不再设置，固定按满级 90
	const charLv = input.charLv || 90;
	const enemyLv = ENEMY_LEVEL_BY_WORLD[input.worldLevel] || 90;

	/* ---------- ① 基数区 ---------- */
	const atk = input.atk || 0;

	/* ---------- ② 倍率乘区 ---------- */
	const skillRatio = getSkillRatio(input.character, input.skill);
	const rawRatio = input.ratio > 0 ? input.ratio : skillRatio || 0;
	const ratioMul = 1 + (input.ratioBoost || 0) / 100;
	const ratioZone = (rawRatio / 100) * ratioMul; // 实际倍率倍数

	/* ---------- ③ 伤害加成乘区 ---------- */
	const bonusZone = 1 + ((input.bonus || 0) + (input.skillBonus || 0)) / 100;

	/* ---------- ④ 伤害加深区 ---------- */
	const amplifyZone = 1 + (input.amplify || 0) / 100;

	/* ---------- ⑤ 暴击乘区 ---------- */
	const cr = (input.cr || 0) / 100;
	const cd = (input.cd || 0) / 100;
	const critZone = 1 + cr * (cd - 1); // 期望
	const critZoneMax = cd; // 必定暴击时

	/* ---------- ⑥ 防御乘区 ---------- */
	const pen = (input.pen || 0) / 100;
	const baseDef =
		enemy && typeof enemy.def === "number" && enemy.def > 0 ? enemy.def : 792 + 8 * enemyLv;
	const enemyDef = baseDef * (1 - pen);
	const defZone = (800 + 8 * charLv) / (enemyDef + 800 + 8 * charLv);

	/* ---------- ⑦ 抗性乘区 ---------- */
	let resPct = input.res || 0;
	if (enemy && char && enemy.resByElement && typeof enemy.resByElement[char.element] === "number") {
		resPct = enemy.resByElement[char.element];
	}
	const resZone = 1 - resPct / 100;

	/* ---------- 合计 ---------- */
	const base = atk * ratioZone;
	const common = bonusZone * amplifyZone * defZone * resZone;

	const normal = base * common; // 不暴击
	const crit = base * common * critZoneMax; // 必定暴击
	const expect = base * common * critZone; // 期望
	const duration = input.duration || 1;
	const dps = expect / duration;

	return [
		{ label: "不暴击", value: normal },
		{ label: "暴击", value: crit },
		{ label: "期望伤害", value: expect, highlight: true, tip: "暴击率加权" },
		{ label: "DPS", value: dps, highlight: true, unit: "/秒", tip: duration + " 秒轴" },

		// 乘区拆解，方便核对公式
		{ label: "倍率乘区", value: ratioZone * 100, unit: "%", tip: rawRatio + "% × " + ratioMul.toFixed(2) },
		{ label: "加成乘区", value: bonusZone * 100, unit: "%", tip: "属性 + 技能" },
		{ label: "加深乘区", value: amplifyZone * 100, unit: "%" },
		{ label: "暴击乘区", value: critZone * 100, unit: "%", tip: "期望值" },
		{ label: "防御乘区", value: defZone * 100, unit: "%", tip: "角色 " + charLv + " vs 敌人 " + enemyLv },
		{ label: "抗性乘区", value: resZone * 100, unit: "%", tip: "抗性 " + resPct + "%" },
	];
}

window.calcDamage = calcDamage;
