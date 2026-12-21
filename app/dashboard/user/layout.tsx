

import { requireRole } from "@/lib/core/server";
import type { ReactNode } from "react";

const UserDasasboardLayout = async({ children }: { children: ReactNode }) => {
    await requireRole('user')
    return children;
};

export default UserDasasboardLayout;