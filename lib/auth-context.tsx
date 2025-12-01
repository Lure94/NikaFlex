"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { createToken, hashPassword, verifyPassword, isTokenExpired, isValidTokenFormat, decodeToken } from "./jwt-utils"

export type UserRole = "admin" | "user" | "mensajero" | "gerente"

export interface User {
  id: string
  email: string
  firstName: string
  secondName: string
  firstLastName: string
  secondLastName: string
  rol: UserRole
}

export function getFullName(user: User | null): string {
  if (!user) return ""
  return `${user.firstName} ${user.secondName} ${user.firstLastName} ${user.secondLastName}`.replace(/\s+/g, " ").trim()
}

interface RegisteredUser {
  passwordHash: string
  user: User
  isActive: boolean
}

interface AuthContextType {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  isLoading: boolean
  registerUser: (
    email: string,
    password: string,
    firstName: string,
    secondName: string,
    firstLastName: string,
    secondLastName: string,
    rol: UserRole,
  ) => void
  registerCustomer: (
    email: string,
    password: string,
    firstName: string,
    secondName: string,
    firstLastName: string,
    secondLastName: string,
  ) => Promise<{ success: boolean; error?: string }>
  removeUser: (email: string) => void
  updateUserStatus: (email: string, isActive: boolean) => void
  getAllUsers: () => Record<string, RegisteredUser>
  emailExists: (email: string) => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const INITIAL_USERS: Record<string, RegisteredUser> = {
  "admin@nicaflex.com": {
    passwordHash: hashPassword("admin123"),
    user: {
      id: "1",
      email: "admin@nicaflex.com",
      firstName: "Admin",
      secondName: "",
      firstLastName: "Sistema",
      secondLastName: "",
      rol: "admin",
    },
    isActive: true,
  },
  "mensajero@nicaflex.com": {
    passwordHash: hashPassword("mensajero123"),
    user: {
      id: "2",
      email: "mensajero@nicaflex.com",
      firstName: "Carlos",
      secondName: "Eduardo",
      firstLastName: "Martínez",
      secondLastName: "López",
      rol: "mensajero",
    },
    isActive: true,
  },
  "laura.perez@nicaflex.com": {
    passwordHash: hashPassword("mensajero123"),
    user: {
      id: "3",
      email: "laura.perez@nicaflex.com",
      firstName: "Laura",
      secondName: "María",
      firstLastName: "Pérez",
      secondLastName: "García",
      rol: "mensajero",
    },
    isActive: true,
  },
  "cliente@gmail.com": {
    passwordHash: hashPassword("cliente123"),
    user: {
      id: "5",
      email: "cliente@gmail.com",
      firstName: "María",
      secondName: "José",
      firstLastName: "López",
      secondLastName: "Hernández",
      rol: "user",
    },
    isActive: true,
  },
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [registeredUsers, setRegisteredUsers] = useState<Record<string, RegisteredUser>>(INITIAL_USERS)

  // Cargar sesión al montar
  useEffect(() => {
    const savedUsers = localStorage.getItem("nicaflex_users")
    if (savedUsers) {
      setRegisteredUsers(JSON.parse(savedUsers))
    }

    const savedToken = localStorage.getItem("nicaflex_token")
    if (savedToken) {
      if (isValidTokenFormat(savedToken) && !isTokenExpired(savedToken)) {
        const payload = decodeToken(savedToken)
        if (payload) {
          const userData = registeredUsers[payload.email]
          if (userData && userData.isActive) {
            setUser(userData.user)
            setToken(savedToken)
          }
        }
      } else {
        // Token expirado o inválido - limpiar
        localStorage.removeItem("nicaflex_token")
      }
    }
    setIsLoading(false)
  }, [])

  // Guardar usuarios en localStorage
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem("nicaflex_users", JSON.stringify(registeredUsers))
    }
  }, [registeredUsers, isLoading])

  const login = async (email: string, password: string): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const emailLower = email.toLowerCase()
    const registeredUser = registeredUsers[emailLower]

    if (!registeredUser || !registeredUser.isActive) {
      console.log("[Auth] Usuario no encontrado o inactivo")
      return false
    }

    if (!verifyPassword(password, registeredUser.passwordHash)) {
      console.log("[Auth] Contraseña incorrecta")
      return false
    }

    // Crear token JWT
    const newToken = createToken(registeredUser.user)
    setUser(registeredUser.user)
    setToken(newToken)

    // Guardar token en localStorage
    localStorage.setItem("nicaflex_token", newToken)
    localStorage.setItem("nicaflex_user", JSON.stringify(registeredUser.user))

    console.log("[Auth] Login exitoso para:", emailLower)
    return true
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem("nicaflex_token")
    localStorage.removeItem("nicaflex_user")
  }

  const registerUser = (
    email: string,
    password: string,
    firstName: string,
    secondName: string,
    firstLastName: string,
    secondLastName: string,
    rol: UserRole,
  ) => {
    const emailLower = email.toLowerCase()
    const newUser: RegisteredUser = {
      passwordHash: hashPassword(password),
      user: {
        id: String(Date.now()),
        email: emailLower,
        firstName,
        secondName,
        firstLastName,
        secondLastName,
        rol,
      },
      isActive: true,
    }
    setRegisteredUsers((prev) => ({
      ...prev,
      [emailLower]: newUser,
    }))
  }

  const registerCustomer = async (
    email: string,
    password: string,
    firstName: string,
    secondName: string,
    firstLastName: string,
    secondLastName: string,
  ): Promise<{ success: boolean; error?: string }> => {
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const emailLower = email.toLowerCase()

    if (registeredUsers[emailLower]) {
      return { success: false, error: "Este correo electrónico ya está registrado" }
    }

    const newUser: RegisteredUser = {
      passwordHash: hashPassword(password),
      user: {
        id: String(Date.now()),
        email: emailLower,
        firstName,
        secondName,
        firstLastName,
        secondLastName,
        rol: "user",
      },
      isActive: true,
    }

    setRegisteredUsers((prev) => ({
      ...prev,
      [emailLower]: newUser,
    }))

    // Loguear automáticamente
    const newToken = createToken(newUser.user)
    setUser(newUser.user)
    setToken(newToken)
    localStorage.setItem("nicaflex_token", newToken)
    localStorage.setItem("nicaflex_user", JSON.stringify(newUser.user))

    return { success: true }
  }

  const removeUser = (email: string) => {
    const emailLower = email.toLowerCase()
    setRegisteredUsers((prev) => {
      const updated = { ...prev }
      delete updated[emailLower]
      return updated
    })
  }

  const updateUserStatus = (email: string, isActive: boolean) => {
    const emailLower = email.toLowerCase()
    setRegisteredUsers((prev) => ({
      ...prev,
      [emailLower]: {
        ...prev[emailLower],
        isActive,
      },
    }))
  }

  const getAllUsers = () => registeredUsers

  const emailExists = (email: string): boolean => {
    return !!registeredUsers[email.toLowerCase()]
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isLoading,
        registerUser,
        registerCustomer,
        removeUser,
        updateUserStatus,
        getAllUsers,
        emailExists,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth debe usarse dentro de un AuthProvider")
  }
  return context
}
