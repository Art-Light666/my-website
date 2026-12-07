/**
 * 访问统计接口（Cloudflare Pages Functions）
 * GET /api/views?path=/posts/xxx/
 *
 * 计数规则：
 *   page:<path>  每打开一次这个页面 +1     （文章阅读量）
 *   site:pv      30 分钟内的连续浏览算一次   （访问人次）
 *
 * 只统计站点真实存在的页面，爬虫扫描 sitemap.xml、/admin 之类的垃圾路径直接忽略，
 * 不会污染计数（之前 KV 里那一堆 page:/sitemap.xml 就是这么来的）。
 */

function getKV(env) {
	if (!env) return null;
	for (const name of ["VIEWS", "views", "Views"]) {
		const kv = env[name];
		if (kv && typeof kv.get === "function" && typeof kv.put === "function") {
			return kv;
		}
	}
	return null;
}

/** 统一路径写法：小写、去 index.html、补尾斜杠、折叠多余斜杠 */
function normalizePath(raw) {
	let p = String(raw || "/").split("?")[0].split("#")[0].toLowerCase();
	if (!p.startsWith("/")) p = `/${p}`;

	if (p.endsWith("/index.html")) {
		p = p.slice(0, -"/index.html".length);
	} else if (p.endsWith(".html")) {
		p = p.slice(0, -".html".length);
	}

	p = p.replace(/\/{2,}/g, "/");
	if (!p.endsWith("/")) p = `${p}/`;

	return p || "/";
}

/**
 * 只统计这些页面：
 *   /
 *   /about/  /archive/  /friends/  /downloads/
 *   /posts/<slug>/
 *   /tools/<slug>/
 */
const TRACKABLE =
	/^\/(?:$|(?:posts|tools)\/[a-z0-9_-]+\/$|(?:about|archive|friends|downloads)\/$)/;

function isTrackable(path) {
	return TRACKABLE.test(path);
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

		/* ---------- 清理垃圾 key（需要后台密码） ---------- */
		if (url.searchParams.get("purge") === "1") {
			const secret = env.ADMIN_PASSWORD || "";
			if (!secret || url.searchParams.get("key") !== secret) {
				return respond({ error: "forbidden" }, 403);
			}
			const removed = [];
			let cursor;
			do {
				const page = await kv.list({ cursor, limit: 1000 });
				for (const k of page.keys || []) {
					if (!k.name.startsWith("page:")) continue;
					const p = k.name.slice("page:".length);
					if (!isTrackable(p)) {
						await kv.delete(k.name);
						removed.push(k.name);
					}
				}
				cursor = page.list_complete ? null : page.cursor;
			} while (cursor);
			return respond({ ok: true, removedCount: removed.length, removed });
		}

		/* ---------- 只读查看，不计数 ---------- */
		const pageKey = `page:${path}`;

		if (url.searchParams.get("peek") === "1") {
			const [pageRaw, pvRaw] = await Promise.all([kv.get(pageKey), kv.get("site:pv")]);
			return respond({
				path,
				pageViews: toInt(pageRaw),
				siteViews: toInt(pvRaw),
				peek: true,
			});
		}

		/* ---------- 只统计真实页面 ---------- */
		if (!isTrackable(path)) {
			const pvRaw = await kv.get("site:pv");
			return respond({
				path,
				pageViews: 0,
				siteViews: toInt(pvRaw),
				ignored: true,
			});
		}

		const cookieHeader = request.headers.get("cookie");
		const [pageRaw, pvRaw] = await Promise.all([kv.get(pageKey), kv.get("site:pv")]);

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
