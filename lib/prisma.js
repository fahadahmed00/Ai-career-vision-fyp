import { PrismaClient } from "@prisma/client";

const prismaClientSingleton = () => {
    // Suppress Prisma connection warnings during build
    return new PrismaClient({
        log: process.env.NODE_ENV === "production" ? [] : ["error"],
    });
};

export const db = globalThis.prisma ?? prismaClientSingleton();

if (process.env.NODE_ENV !== "production") {
    globalThis.prisma = db;
}



// globalThis.prisma: This global variable ensures that the Prisma client instance is
// reused across hot reloads during development. Without this, each time your application
// reloads, a new instance of the Prisma client would be created, potentially leading
// to connection issues.