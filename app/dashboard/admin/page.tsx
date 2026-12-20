import type { Metadata } from "next";
import OverviewContent from "./overview";


export const metadata: Metadata = {
    title: "Admin Overview | Bechedaw.com",
};

export default function AdminOverviewPage() {
    return <OverviewContent />;
}