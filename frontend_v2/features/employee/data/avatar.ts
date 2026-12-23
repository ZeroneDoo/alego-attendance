export function avatarPath(path: string | null) {
  return path && /^avatars\/[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(path)
    ? "/storage/" + path
    : null;
}
