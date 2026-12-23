
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
    interface User {
        role: string;
        isActive: boolean;
        sid: string;
        deadline: number;
        expires: number;
    }

    interface Session {
        user: {
            id: string;
            role: string;
            isActive: boolean;
        } & DefaultSession["user"];
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        id: string;
        role: string;
        isActive: boolean;
        sid: string;
        deadline: number;
        expires: number;
    }
}
