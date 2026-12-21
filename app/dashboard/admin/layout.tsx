

import { requireRole } from "@/lib/core/server";
import type { ReactNode } from "react";

const AdminDasasboardLayout = async({ children }: { children: ReactNode }) => {
    await requireRole('admin')
    return children;
};

export default AdminDasasboardLayout;