/**
 * 访问统计接口（Cloudflare Pages Functions）
 * GET /api/views?path=/posts/xxx/
 *
 * 计数规则：
 *   page:<path>  每打开一次这个页面 +1     （文章阅读量，每次导航都算）
 *   site:pv      30 分钟内的连续浏览算一次   （访问人次，站内跳转不重复加）
 */

function getKV(env) {
	// 绑定名大小写都可能，挨个试；避免误碰 Pages 自带的 ASSETS（RPC 绑定）
	if (!env) return null;
	for (const name of ["VIEWS", "views", "Views"]) {
		const kv = env[name];
		if (kv && typeof kv.get === "function" && typeof kv.put === "function") {
			return kv;
		}
	}
	return null;
}

/**
 * 把同一个页面的各种写法统一成一种 key，避免计数被拆散：
 *   /posts/x            → /posts/x/
 *   /posts/x/index.html → /posts/x/
 *   /posts/x.html       → /posts/x/
 *   /posts//x/          → /posts/x/
 */
function normalizePath(raw) {
	let p = String(raw || "/").split("?")[0].split("#")[0];
	if (!p.startsWith("/")) p = `/${p}`;

	// 去掉 index.html 或 .html 后缀
	if (p.endsWith("/index.html")) {
		p = p.slice(0, -"/index.html".length);
	} else if (p.endsWith(".html")) {
		p = p.slice(0, -".html".length);
	}

	// 折叠重复斜杠
	p = p.replace(/\/{2,}/g, "/");

	// 统一带结尾斜杠
	if (!p.endsWith("/")) p = `${p}/`;

	return p || "/";
}

function readCookie(cookieHeader, name) {
	if (!cookieHeader) return null;
	for (const part of cookieHeader.split(";")) {
		const trimmed = part.trim();
		const idx = trimmed.indexOf("=");
		if (idx > 0 && trimmed.slice(0, idx) === name) return trimmed.slice(idx + 1);
	}
	return null;
}

function respond(payload, status, cookies) {
	const headers = new Headers({
		"content-type": "application/json; charset=utf-8",
		"cache-control": "no-store",
	});
	for (const cookie of cookies || []) {
		headers.append("set-cookie", cookie);
	}
	return new Response(JSON.stringify(payload), { status: status || 200, headers });
}

function toInt(value) {
	return Number.parseInt(value || "0", 10) || 0;
}

export async function onRequest(context) {
	try {
		const request = context.request;
		const env = context.env;
		const url = new URL(request.url);

		let rawPath = url.searchParams.get("path") || "/";
		if (rawPath.length > 300) rawPath = rawPath.slice(0, 300);
		const path = normalizePath(rawPath);

		const kv = getKV(env);
		if (!kv) {
			return respond({ error: "kv_binding_missing", envKeys: Object.keys(env || {}) }, 503);
		}

		const cookieHeader = request.headers.get("cookie");
		const pageKey = `page:${path}`;

		const [pageRaw, pvRaw] = await Promise.all([kv.get(pageKey), kv.get("site:pv")]);

		// 调试/查看用：?peek=1 只读，不计数
		if (url.searchParams.get("peek") === "1") {
			return respond({
				path,
				pageViews: toInt(pageRaw),
				siteViews: toInt(pvRaw),
				peek: true,
			});
		}

		// 重置用：?reset=1&key=<ADMIN_PASSWORD>&path=<可选>，不给 path 就是站总访问
		if (url.searchParams.get("reset") === "1") {
			const secret = env.ADMIN_PASSWORD || "";
			if (!secret || url.searchParams.get("key") !== secret) {
				return respond({ error: "forbidden" }, 403);
			}
			const target = url.searchParams.get("path");
			if (target) {
				const p = normalizePath(target);
				await kv.delete(`page:${p}`);
				return respond({ ok: true, reset: "page", path: p });
			}
			await kv.delete("site:pv");
			return respond({ ok: true, reset: "site:pv" });
		}

		// 每次打开页面都算一次阅读
		const pageViews = toInt(pageRaw) + 1;

		let siteViews = toInt(pvRaw);
		const cookies = [];
		const writes = [kv.put(pageKey, String(pageViews))];

		// 站内跳转不重复加访问人次：30 分钟内算同一次访问
		const hasSession = readCookie(cookieHeader, "bz_sess") === "1";
		const siteReset = pvRaw === null;
		if (!hasSession || siteReset) {
			siteViews += 1;
			writes.push(kv.put("site:pv", String(siteViews)));
		}
		cookies.push("bz_sess=1; Max-Age=1800; Path=/; SameSite=Lax");

		await Promise.all(writes);

		return respond({ path, pageViews, siteViews, newVisit: !hasSession }, 200, cookies);
	} catch (error) {
		return respond(
			{ error: "exception", message: error && error.message ? error.message : String(error) },
			500,
		);
	}
}
