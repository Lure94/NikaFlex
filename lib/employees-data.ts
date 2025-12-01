export interface Employee {
  id: string
  firstName: string
  secondName: string
  firstLastName: string
  secondLastName: string
  email: string
  role: "admin" | "employee" | "mensajero" | "gerente"
  department: string
  phone: string
  status: "active" | "inactive"
  createdAt: string
}

// Helper para obtener nombre completo
export function getEmployeeFullName(emp: Employee): string {
  return `${emp.firstName} ${emp.secondName} ${emp.firstLastName} ${emp.secondLastName}`.replace(/\s+/g, " ").trim()
}

export const EMPLOYEES_DB: Employee[] = [
  {
    id: "1",
    firstName: "Admin",
    secondName: "",
    firstLastName: "Sistema",
    secondLastName: "",
    email: "admin@nicaflex.com",
    role: "admin",
    department: "Gerencia",
    phone: "+505 8888-1111",
    status: "active",
    createdAt: "01 Ene, 2024",
  },
  {
    id: "2",
    firstName: "Carlos",
    secondName: "Eduardo",
    firstLastName: "Martínez",
    secondLastName: "López",
    email: "mensajero@nicaflex.com",
    role: "mensajero",
    department: "Logística",
    phone: "+505 8888-2222",
    status: "active",
    createdAt: "15 Feb, 2024",
  },
  {
    id: "3",
    firstName: "Laura",
    secondName: "María",
    firstLastName: "Pérez",
    secondLastName: "García",
    email: "laura.perez@nicaflex.com",
    role: "mensajero",
    department: "Atención al Cliente",
    phone: "+505 8888-3333",
    status: "active",
    createdAt: "20 Mar, 2024",
  },
  {
    id: "4",
    firstName: "Roberto",
    secondName: "Antonio",
    firstLastName: "Sánchez",
    secondLastName: "Ruiz",
    email: "roberto.sanchez@nicaflex.com",
    role: "mensajero",
    department: "Aduanas",
    phone: "+505 8888-4444",
    status: "inactive",
    createdAt: "10 Abr, 2024",
  },
]
