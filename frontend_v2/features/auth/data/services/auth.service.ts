import { signIn, signOut } from "next-auth/react";
import {
    LoginRequest,
    MeApiResponse,
} from "../types/auth.type";
import { bffRequest } from "@/lib/api/bff-client";

export const authService = {
    login: async (data: LoginRequest) => {
         const result = await signIn("credentials", {
            email: data.email,
            password: data.password,
            redirect: false,
            callbackUrl: "/dashboard"
        });

        // Pastikan response tersedia
        if (!result) {
            throw new Error("Terjadi kesalahan saat melakukan login");
        }

        // Periksa apakah autentikasi gagal
        if (result.error) {
            if (result.error === "CredentialsSignin") {
                throw new Error("Email atau password tidak valid");
            }

            throw new Error("Login gagal. Silakan coba kembali.");
        }

        window.location.replace("/dashboard");
        return result;
    },

    getMe: async (): Promise<MeApiResponse> => {
        return bffRequest<MeApiResponse>("auth/me", {
            method: "GET",
        });
    },
    logout: async () => {
        try {
            // Revoke token Sanctum di Laravel
            await bffRequest("auth/logout", {
                method: "POST",
            });
        } finally {
            // Hapus session NextAuth, meskipun request Laravel gagal
            await signOut({
                redirect: false,
            });
        }
    },
};
