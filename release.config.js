const ref = process.env.GITHUB_REF;
const branch = ref.split("/").pop();

// Renovate historically wrote `fix(deps) ...` without the conventional colon.
// Keep accepting that form so already-merged dependency commits still release.
const parserOpts = {
	headerPattern: /^(\w+)(?:\((.*)\))?!?:? (.*)$/,
	breakingHeaderPattern: /^(\w+)(?:\((.*)\))?!: (.*)$/,
};

const config = {
	branches: [
		"master",
		{ name: "dev", prerelease: "rc" },
		{ name: "alpha", prerelease: true },
	],
	plugins: [
		["@semantic-release/commit-analyzer", { parserOpts }],
		["@semantic-release/release-notes-generator", { parserOpts }],
		[
			"@semantic-release/npm",
			{
				publish: "false",
			},
		],
		[
			"@semantic-release/exec",
			{
				prepareCmd:
					"tar -czvf build.tar.gz pnpm-workspace.yaml package.json pnpm-lock.yaml build app lib prisma prisma.config.ts public styles .env.example CHANGELOG.md README.md remix.config.js remix.env.d.ts server.ts tsconfig.json postcss.config.js",
			},
		],
		[
			"@semantic-release/github",
			{
				assets: [{ path: "build.tar.gz", name: "build.tar.gz" }],
			},
		],
	],
};

if (
	config.branches.some(
		(it) => it === branch || (it.name === branch && !it.prerelease),
	)
) {
	config.plugins.push("@semantic-release/changelog", [
		"@semantic-release/git",
		{
			assets: ["CHANGELOG.md", "package.json"],
			message:
				"chore(release): ${nextRelease.version} \n\n${nextRelease.notes}",
		},
	]);
}

module.exports = config;
