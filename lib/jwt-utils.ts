import type { User, UserRole } from "./auth-context"

const TOKEN_EXPIRY = 24 * 60 * 60 * 1000 // 24 horas

export interface TokenPayload {
  id: string
  email: string
  rol: UserRole
  iat: number
  exp: number
}

// Función simple para encriptar contraseña (para desarrollo)
// En producción usar bcryptjs
export function hashPassword(password: string): string {
  // Simple hash para desarrollo - CAMBIAR EN PRODUCCIÓN
  return btoa(password)
}

export function verifyPassword(password: string, hash: string): boolean {
  return btoa(password) === hash
}

export function createToken(user: User): string {
  const payload: TokenPayload = {
    id: user.id,
    email: user.email,
    rol: user.rol,
    iat: Date.now(),
    exp: Date.now() + TOKEN_EXPIRY,
  }

  // Simple JWT sin librería (para desarrollo)
  // En producción: usar RS256 con clave privada en servidor
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }))
  const body = btoa(JSON.stringify(payload))

  // Firma básica para desarrollo (sin secreto en cliente)
  const signature = btoa(JSON.stringify({ signed: true }))

  return `${header}.${body}.${signature}`
}

export function decodeToken(token: string): TokenPayload | null {
  try {
    const parts = token.split(".")
    if (parts.length !== 3) {
      console.log("[JWT] Token con formato inválido")
      return null
    }
    const payload = JSON.parse(atob(parts[1]))
    return payload
  } catch (error) {
    console.log("[JWT] Error decodificando token:", error)
    return null
  }
}

export function isTokenExpired(token: string): boolean {
  const payload = decodeToken(token)
  if (!payload) return true
  return payload.exp < Date.now()
}

// Función auxiliar para verificar estructura del token
export function isValidTokenFormat(token: string): boolean {
  const parts = token.split(".")
  return parts.length === 3 && parts.every((part) => part.length > 0)
}
