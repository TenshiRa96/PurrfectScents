import type { Metadata } from "next";

import { AdminStudio } from "@/components/admin-studio";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false
  }
};

export default function AdminRoute() {
  return <AdminStudio />;
}
