import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

export const authOptions: NextAuthOptions = {
    session: {
        strategy: "jwt",
        maxAge: 60 * 60 * 8,
    },

    providers: [
        CredentialsProvider({
            name: "Credentials",

            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },

            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    console.error("[AUTH] Email or password is missing");
                    return null;
                }

                try {
                    const url = `${process.env.LARAVEL_API_URL}/api/auth/login`;

                    const response = await fetch(url, {
                        method: "POST",
                        headers: {
                            Accept: "application/json",
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({
                            email: credentials.email,
                            password: credentials.password,
                        }),
                        cache: "no-store",
                    });

                    const result = await response.json().catch(() => null);

                    if (!response.ok || !result?.success) {
                        console.error("[AUTH] Laravel authentication failed");
                        return null;
                    }

                    const { user, token } = result.data;

                    if (!user || !token) {
                        console.error("[AUTH] User or token missing");
                        return null;
                    }

                    if (!user.is_active) {
                        console.error("[AUTH] User is inactive");
                        return null;
                    }

                    return {
                        id: String(user.id),
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        isActive: user.is_active,
                        laravelAccessToken: token,
                    };

                } catch {
                    console.error("[AUTH] Permintaan login gagal diproses.");
                    return null;
                }
            }
        }),
    ],

    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
                token.role = user.role;
                token.isActive = user.isActive;
                token.laravelAccessToken = user.laravelAccessToken;
            }

            return token;
        },

        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string;
                session.user.role = token.role as string;
                session.user.isActive = token.isActive as boolean;
            }

            return session;
        },
    },
};
