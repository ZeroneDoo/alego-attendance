export function avatarPath(path: string | null) {
  return path && /^avatars\/[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(path)
    ? "/storage/" + path
    : null;
}

export function avatarInitials(name: string) {
  const words = name.trim().split(/\s+/);
  return [words[0], words.length > 1 ? words.at(-1) : ""]
    .map(word => Array.from(word ?? "")[0] ?? "").join("").toUpperCase() || "?";
}

const unavailable = new Set<string>();

export function crmAvatar(path: string | null) {
  const url = avatarPath(path);
  return url && !unavailable.has(url) ? url : null;
}

export function rememberBrokenAvatar(url: string) {
  unavailable.add(url);
}
