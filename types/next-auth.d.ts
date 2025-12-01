import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string;
      image?: string;
      orgId?: string;
    };
  }

  interface User {
    id: string;
    orgId?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    orgId?: string;
  }
}

