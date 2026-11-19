import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

export const { handlers, auth, signIn, signOut } = NextAuth({
    session: {
        strategy: "jwt",
    },

    providers: [
        Credentials({
            credentials: {
                email: {},
                password: {},
            },

            async authorize(credentials) {
                const response = await fetch(
                    `${process.env.LARAVEL_API_URL}/api/auth/login`,
                    {
                        method: "POST",
                        headers: {
                            Accept: "application/json",
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify(credentials),
                    }
                );

                if (!response.ok) {
                    return null;
                }

                const result = await response.json();

                if (!result.success) {
                    return null;
                }

                return {
                    id: String(result.data.user.id),
                    name: result.data.user.name,
                    email: result.data.user.email,

                    // Token internal untuk BFF.
                    laravelAccessToken: result.data.token,
                };
            },
        }),
    ],

    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.laravelAccessToken = (
                    user as typeof user & {
                        laravelAccessToken: string;
                    }
                ).laravelAccessToken;
            }

            return token;
        },

        async session({ session, token }) {
            // Jangan expose laravelAccessToken ke browser.
            return session;
        },
    },
});