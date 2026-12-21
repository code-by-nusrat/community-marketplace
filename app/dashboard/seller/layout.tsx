

import { requireRole } from "@/lib/core/server";
import type { ReactNode } from "react";

const SellerDasasboardLayout = async({ children }: { children: ReactNode }) => {
    await requireRole('seller')
    return children;
};

export default SellerDasasboardLayout;