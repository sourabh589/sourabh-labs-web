import { Octokit } from "@octokit/rest";

function getOctokit() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN is not configured.");
  return new Octokit({ auth: token });
}

export function parseGitHubRepo(url: string): { owner: string; repo: string } | null {
  try {
    const u = new URL(url);
    if (!u.hostname.includes("github.com")) return null;
    const [owner, repo] = u.pathname.replace(/^\/|\/$/g, "").split("/");
    if (!owner || !repo) return null;
    return { owner, repo: repo.replace(/\.git$/, "") };
  } catch {
    return null;
  }
}

export async function fetchRepoStats(owner: string, repo: string) {
  const octokit = getOctokit();
  const { data: repoData } = await octokit.repos.get({ owner, repo });

  let latestTag: string | null = null;
  try {
    const { data: rel } = await octokit.repos.getLatestRelease({ owner, repo });
    latestTag = rel.tag_name;
  } catch {
    latestTag = null;
  }

  return {
    stars: repoData.stargazers_count,
    forks: repoData.forks_count,
    latestTag,
  };
}

export async function publishAssetToGitHubRelease(params: {
  owner: string;
  repo: string;
  versionName: string;
  releaseNotes: string;
  fileName: string;
  mimeType: string;
  fileBuffer: Buffer;
}) {
  const octokit = getOctokit();
  const tagName = params.versionName.startsWith("v")
    ? params.versionName
    : `v${params.versionName}`;

  let release;
  try {
    const existing = await octokit.repos.getReleaseByTag({
      owner: params.owner,
      repo: params.repo,
      tag: tagName,
    });
    release = existing.data;
  } catch {
    const created = await octokit.repos.createRelease({
      owner: params.owner,
      repo: params.repo,
      tag_name: tagName,
      name: `${params.repo} ${tagName}`,
      body: params.releaseNotes,
      draft: false,
      prerelease: false,
    });
    release = created.data;
  }

  const duplicate = release.assets.find((a) => a.name === params.fileName);
  if (duplicate) {
    await octokit.repos.deleteReleaseAsset({
      owner: params.owner,
      repo: params.repo,
      asset_id: duplicate.id,
    });
  }

  const uploaded = await octokit.repos.uploadReleaseAsset({
    owner: params.owner,
    repo: params.repo,
    release_id: release.id,
    name: params.fileName,
    data: params.fileBuffer as unknown as string,
    headers: {
      "content-type": params.mimeType,
      "content-length": params.fileBuffer.length,
    },
  });

  return {
    releaseId: BigInt(release.id),
    releaseUrl: release.html_url,
    assetId: BigInt(uploaded.data.id),
    downloadUrl: uploaded.data.browser_download_url,
  };
}
