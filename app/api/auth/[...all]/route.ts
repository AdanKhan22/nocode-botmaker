import { getAuth } from "@/lib/auth/server";

const handler = (request: Request) => getAuth().handler(request);

export { handler as GET, handler as POST };
