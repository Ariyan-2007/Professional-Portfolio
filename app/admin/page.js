import ContentPage, { ContentHeading } from "../../components/ContentPage";
import AdminDashboard from "../../components/AdminDashboard";
import { adminConfigured, isAuthenticated } from "../../lib/admin-auth";
export const dynamic = "force-dynamic";
export const metadata = {title:"Admin",robots:{index:false,follow:false},alternates:{canonical:"/admin"}};

export default async function Admin() {
  let authenticated = false, unavailable = false;
  const configured = adminConfigured();
  if (configured) {
    try { authenticated = await isAuthenticated(); } catch { unavailable = true; }
  }
  return <ContentPage><ContentHeading eyebrow="PRIVATE LOGBOOK" title="Content administration">Manage your articles and music collection.</ContentHeading>
    {!configured ? <p className="content-empty">The administration area has not been configured. Set the database and admin password environment variables to activate it.</p> : unavailable ? <p className="content-empty">The content database is unavailable. Try again later.</p> : <AdminDashboard authenticated={authenticated}/>}
  </ContentPage>;
}
