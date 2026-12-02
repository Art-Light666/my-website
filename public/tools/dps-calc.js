/**
 * ═══════════════════════════════════════════════════════════════
 *   鸣潮 DPS 计算 —— 你的地盘
 *   只改 calcDamage 函数，界面不用碰
 * ═══════════════════════════════════════════════════════════════
 *
 * 【鸣潮伤害公式】（社区整理，已按官方机制核对）
 *
 *   总伤害 = 基数区 × 倍率乘区 × 伤害加成乘区 × 伤害加深区
 *          × 暴击乘区 × 防御乘区 × 抗性乘区
 *
 *   基数区      攻击力（角色基础 + 武器 + 加成后的面板值）
 *   倍率乘区    技能倍率 × (1 + 倍率提升)
 *   伤害加成区  1 + 属性伤害加成 + 对应技能类型加成
 *   伤害加深区  1 + 延奏技能等"加深"来源（独立乘算，不和加成加算）
 *   暴击乘区    不暴击 1；暴击 = 暴击伤害；期望 = 1 + 暴击率 × (暴击伤害 − 1)
 *   防御乘区    (800 + 8×角色等级) / (怪物防御×(1−穿透) + 800 + 8×角色等级)
 *               怪物防御 = 792 + 8×怪物等级
 *               → 不穿透时化简为 (100 + 角色等级) / (199 + 敌人等级 + 角色等级)
 *   抗性乘区    1 − 抗性（大世界怪物基础全抗 10%，同属性怪额外 +30%）
 *
 * 【入参】
 *   input.character / skill / charLv
 *   input.enemy / worldLevel / res
 *   input.atk / ratio / bonus / amplify / cr / cd / pen / duration
 *
 * 【返回】数组，每项一张结果卡片：{ label, value, unit?, highlight?, tip? }
 * ═══════════════════════════════════════════════════════════════
 */

// ⚠️ 世界等级 → 敌人等级（示例映射，请按游戏实际数值替换）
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

	// 界面上手填的倍率优先；只有留空（0）时才回退到角色表里的技能倍率
	const skillRatio = getSkillRatio(input.character, input.skill);
	const ratio = (input.ratio > 0 ? input.ratio : skillRatio || 0) / 100;

	const charLv = input.charLv || 90; // 界面不再设角色等级，默认按满级 90 算
	const enemyLv = ENEMY_LEVEL_BY_WORLD[input.worldLevel] || 90;
	const pen = input.pen / 100;

	/* ---------- 防御乘区（鸣潮公式） ----------
	   怪物防御 = 792 + 8 × 怪物等级
	   攻击方系数 = 800 + 8 × 角色等级 */
	// 敌人填了防御力就用它，否则按 792 + 8×等级 推算
	const baseDef = enemy && typeof enemy.def === "number" && enemy.def > 0 ? enemy.def : 792 + 8 * enemyLv;
	const enemyDef = baseDef * (1 - pen);
	const defense = (800 + 8 * charLv) / (enemyDef + 800 + 8 * charLv);

	/* ---------- 其他乘区 ---------- */
	// 抗性区：敌人配了对应属性抗性就用它，否则用界面上的抗性
	let resPct = input.res;
	if (enemy && char && enemy.resByElement && typeof enemy.resByElement[char.element] === "number") {
		resPct = enemy.resByElement[char.element];
	}
	const resist = 1 - resPct / 100;

	const bonus = 1 + input.bonus / 100; // 伤害加成区
	const amplify = 1 + (input.amplify || 0) / 100; // 伤害加深区

	const cr = input.cr / 100;
	const cd = input.cd / 100;
	const critExpect = 1 + cr * (cd - 1); // 暴击期望

	/* ---------- 合成 ---------- */
	const base = input.atk * ratio;
	const common = bonus * amplify * defense * resist;

	const normal = base * common; // 不暴击
	const crit = normal * cd; // 暴击
	const expect = base * critExpect * common; // 期望
	const dps = expect / (input.duration || 1);

	return [
		{ label: "不暴击", value: normal },
		{ label: "暴击", value: crit },
		{ label: "期望伤害", value: expect, highlight: true, tip: "暴击率加权" },
		{ label: "DPS", value: dps, highlight: true, unit: "/秒", tip: input.duration + " 秒轴" },
		{
			label: "防御乘区",
			value: defense * 100,
			unit: "%",
			tip: "角色 " + charLv + " 级 vs 敌人 " + enemyLv + " 级",
		},
		{
			label: "使用倍率",
			value: input.ratio > 0 ? input.ratio : skillRatio || 0,
			unit: "%",
			tip: (char ? char.name : "未选角色") + " / " + (enemy ? enemy.name : "未选敌人"),
		},
	];
}

window.calcDamage = calcDamage;
