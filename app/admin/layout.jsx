import "../../src/styles/admin.css";
export const metadata = {
  title: "Site administration",
  robots: { index: false, follow: false },
};
export default function AdminLayout({ children }) {
  return children;
}
