export function postImageUrl(filename: string): string {
  return `/postImage/${filename}`
}

export function blogImageUrl(filename: string): string {
  return `/blogImage/${filename}`
}

export function avatarImageUrl(filename: string): string {
  if (!filename) return ''
  if (filename.startsWith('http://') || filename.startsWith('https://')) return filename
  if (filename.startsWith('/avatarImage/')) return filename
  if (filename.startsWith('avatarImage/')) return `/${filename}`
  return `/avatarImage/${filename}`
}
